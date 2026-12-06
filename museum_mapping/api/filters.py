import django_filters
from django_filters import rest_framework as filters
from museums.models import Museum
from regions.models import Region

class MuseumFilter(filters.FilterSet):
    # visitors filters
    visitors_min = filters.NumberFilter(field_name="visitors", lookup_expr='gte')
    visitors_max = filters.NumberFilter(field_name="visitors", lookup_expr='lte')
    visitors_range = filters.RangeFilter(field_name="visitors")

    # admission filters
    admission_min = filters.NumberFilter(field_name="admission", lookup_expr='gte')
    admission_max = filters.NumberFilter(field_name="admission", lookup_expr='lte')
    admission_range = filters.RangeFilter(field_name="admission")

    # established filters
    established_min = filters.NumberFilter(field_name="established", lookup_expr='gte')
    established_max = filters.NumberFilter(field_name="established", lookup_expr='lte')
    established_range = filters.RangeFilter(field_name="established")

    # Geographic filters
    city = filters.CharFilter(lookup_expr='icontains')
    country = filters.CharFilter(lookup_expr='icontains')

    # Multiple choice filters
    museum_type = filters.MultipleChoiceFilter(choices=Museum._meta.get_field('museum_type').choices)

    class Meta:
        model = Museum
        fields = {
            'name': ['icontains', 'istartswith'],
            'elevation': ['gte', 'lte'],
        }


class RegionFilter(filters.FilterSet):
    #population filters
    population_min = filters.NumberFilter(field_name="total_population", lookup_expr='gte')
    population_max = filters.NumberFilter(field_name="total_population", lookup_expr='lte')
    population_range = filters.RangeFilter(field_name="total_population")

    #population density filters
    density_min = filters.NumberFilter(field_name="population_density", lookup_expr='gte')
    density_max = filters.NumberFilter(field_name="population_density", lookup_expr='lte')

    #area filters
    area_min = filters.NumberFilter(field_name="area_km2", lookup_expr='gte')
    area_max = filters.NumberFilter(field_name="area_km2", lookup_expr='lte')
    area_range = filters.RangeFilter(field_name="area_km2")

    #land use filters - filtering by minimum percentage in region
    agri_min = filters.NumberFilter(field_name="agricultural_area_pct", lookup_expr='gte') 
    forest_min = filters.NumberFilter(field_name="forest_area_pct", lookup_expr='gte')
    urban_min = filters.NumberFilter(field_name="urban_area_pct", lookup_expr='gte')
    
    #admin filters
    region_type = filters.MultipleChoiceFilter(choices=Region._meta.get_field('region_type').choices)
    admin_level = filters.NumberFilter()
    country = filters.CharFilter(lookup_expr='icontains')

    class Meta:
        model = Region
        fields = {
            'name': ['icontains', 'istartswith'],
        }

    