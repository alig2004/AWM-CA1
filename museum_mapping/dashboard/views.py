from django.shortcuts import render
from django.db.models import Avg, Count, Max, Min, Sum

#model imports
from museums.models import Museum
from regions.models import Region


#main dashboard view
def index(request):
    context = {
        'total_museums': Museum.objects.count(),
        'total_regions': Region.objects.count(),
        'total_cities': Museum.objects.values_list('city', flat=True).distinct().count(),
        'total_countries': Museum.objects.values_list('country', flat=True).distinct().count(),
        'museum_types': [choice[0] for choice in Museum._meta.get_field('museum_type').choices],
        'region_types': [choice[0] for choice in Region._meta.get_field('region_type').choices],
        'cities': Museum.objects.values_list('city', flat=True).distinct(),
    }
    
    return render(request, 'dashboard/index.html', context)