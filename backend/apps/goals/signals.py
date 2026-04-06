from django.db.models.signals import post_save, post_delete
from django.dispatch import receiver

def update_milestone_progress(milestone):
    if not milestone:
        return
    
    # Lazy import to avoid circular dependencies
    from apps.plans.models import DailyPlanItem
    
    total = milestone.daily_items.count()
    if total == 0:
        milestone.progress = 0
    else:
        done = milestone.daily_items.filter(is_done=True).count()
        milestone.progress = int((done / total) * 100)
    
    # Save without triggering signals recursively if possible, 
    # but here it's fine since we handle it in receiver
    milestone.save()
    update_goal_progress(milestone.goal)

def update_goal_progress(goal):
    if not goal:
        return
    
    milestones = goal.milestones.all()
    if not milestones.exists():
        return
    
    avg_progress = sum(m.progress for m in milestones) / milestones.count()
    goal.progress = int(avg_progress)
    goal.save()

@receiver(post_save, sender='plans.DailyPlanItem')
def on_plan_item_save(sender, instance, **kwargs):
    if instance.milestone:
        update_milestone_progress(instance.milestone)

@receiver(post_delete, sender='plans.DailyPlanItem')
def on_plan_item_delete(sender, instance, **kwargs):
    if instance.milestone:
        update_milestone_progress(instance.milestone)

@receiver(post_save, sender='goals.WeeklyMilestone')
def on_milestone_save(sender, instance, **kwargs):
    if instance.goal:
        update_goal_progress(instance.goal)

@receiver(post_delete, sender='goals.WeeklyMilestone')
def on_milestone_delete(sender, instance, **kwargs):
    if instance.goal:
        update_goal_progress(instance.goal)
