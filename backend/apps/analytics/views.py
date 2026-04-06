from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import permissions
from django.utils.dateparse import parse_date
from django.utils import timezone
import datetime
from django.db.models import Count, Q
from apps.plans.models import DailyPlanItem, Big3Selection
from apps.tasks.models import Task, TaskStatus
from apps.goals.models import MonthlyGoal, WeeklyMilestone
from apps.inbox.models import InboxItem

def _calc_rate(done, total):
    if total == 0:
        return 0
    return round((done / total) * 100)

class DailySummaryView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def get(self, request):
        date_str = request.query_params.get('date', timezone.localdate())
        items = DailyPlanItem.objects.filter(user=request.user, date=date_str)
        total_items = items.count()
        done_items = items.filter(is_done=True).count()
        linked_to_goals = items.filter(milestone__isnull=False).count()
        
        big3 = Big3Selection.objects.filter(user=request.user, date=date_str).first()
        big3_status = {
            "slot_1_done": big3.slot_1.is_done if big3 and big3.slot_1 else False,
            "slot_2_done": big3.slot_2.is_done if big3 and big3.slot_2 else False,
            "slot_3_done": big3.slot_3.is_done if big3 and big3.slot_3 else False,
            "all_done": big3.all_done if big3 else False
        }
        
        inbox_count = InboxItem.objects.filter(user=request.user, is_processed=False).count()
        
        return Response({
            "date": date_str,
            "total_items": total_items,
            "done_items": done_items,
            "linked_to_goals": linked_to_goals,
            "completion_rate": _calc_rate(done_items, total_items),
            "big3": big3_status,
            "inbox_count": inbox_count
        })

class WeeklySummaryView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def get(self, request):
        week_start_str = request.query_params.get('week_start')
        if not week_start_str:
            return Response({"detail": "week_start is required"}, status=400)
            
        week_start = parse_date(week_start_str)
        week_end = week_start + datetime.timedelta(days=6)
        
        items = DailyPlanItem.objects.filter(user=request.user, date__range=[week_start, week_end])
        milestones = WeeklyMilestone.objects.filter(goal__user=request.user, week_start=week_start)
        
        days_data = []
        for i in range(7):
            curr_date = week_start + datetime.timedelta(days=i)
            day_items = items.filter(date=curr_date)
            day_total = day_items.count()
            day_done = day_items.filter(is_done=True).count()
            days_data.append({
                "date": curr_date.isoformat(),
                "total": day_total,
                "done": day_done,
                "rate": _calc_rate(day_done, day_total)
            })
            
        return Response({
            "week_start": week_start_str,
            "days": days_data,
            "milestone_progress": [{"id": m.id, "title": m.title, "progress": m.progress} for m in milestones]
        })

class MonthlySummaryView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def get(self, request):
        month = request.query_params.get('month', timezone.localdate().month)
        year = request.query_params.get('year', timezone.localdate().year)
        
        goals = MonthlyGoal.objects.filter(user=request.user, month=month, year=year)
        goal_data = [{"id": g.id, "title": g.title, "progress": g.progress} for g in goals]
        
        tasks = Task.objects.filter(user=request.user)
        return Response({
            "month": month,
            "year": year,
            "goals": goal_data,
            "total_tasks": tasks.count(),
            "done_tasks": tasks.filter(status=TaskStatus.DONE).count()
        })

class VelocityView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def get(self, request):
        # Last 4 weeks completion %
        today = timezone.localdate()
        # Find last Monday
        last_monday = today - datetime.timedelta(days=today.weekday())
        velocity_data = []
        for i in range(4):
            ws = last_monday - datetime.timedelta(weeks=i)
            we = ws + datetime.timedelta(days=6)
            items = DailyPlanItem.objects.filter(user=request.user, date__range=[ws, we])
            total = items.count()
            done = items.filter(is_done=True).count()
            velocity_data.append({
                "week_start": ws.isoformat(),
                "done": done,
                "rate": _calc_rate(done, total)
            })
        return Response(velocity_data)

class TaskStatsView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def get(self, request):
        tasks = Task.objects.filter(user=request.user)
        by_status = {s[0]: tasks.filter(status=s[0]).count() for s in TaskStatus.choices}
        by_priority = {p: tasks.filter(priority=p).count() for p in ['critical', 'high', 'medium', 'low']}
        
        return Response({
            "by_status": by_status,
            "by_priority": by_priority,
            "total": tasks.count()
        })

class StreakView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def get(self, request):
        profile = request.user.profile
        # Active days this month
        today = timezone.localdate()
        this_month_active = DailyPlanItem.objects.filter(
            user=request.user, 
            date__year=today.year, 
            date__month=today.month,
            is_done=True
        ).values('date').distinct().count()
        
        return Response({
            "current_streak": profile.current_streak,
            "longest_streak": profile.longest_streak,
            "last_active_date": profile.last_active_date,
            "this_month_active_days": this_month_active
        })

class HeatmapView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def get(self, request):
        year = int(request.query_params.get('year', timezone.localdate().year))
        
        # We need task completion counts for every day of the year
        items = DailyPlanItem.objects.filter(user=request.user, date__year=year)
        
        # Group by date
        stats = items.values('date').annotate(
            total=Count('id'),
            done=Count('id', filter=Q(is_done=True))
        )
        
        stats_dict = {s['date'].isoformat(): s for s in stats}
        
        days = []
        start_date = datetime.date(year, 1, 1)
        for i in range(366):
            curr = start_date + datetime.timedelta(days=i)
            if curr.year != year: break
            
            d_str = curr.isoformat()
            d_stats = stats_dict.get(d_str, {"total": 0, "done": 0})
            days.append({
                "date": d_str,
                "total": d_stats['total'],
                "done": d_stats['done'],
                "rate": _calc_rate(d_stats['done'], d_stats['total'])
            })
            
        return Response({
            "year": year,
            "days": days
        })
