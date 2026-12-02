from rest_framework import serializers
from rest_framework_gis.serializers import GeoFeatureModelSerializer
from museums.models import Museum
from regions.models import Region

class MuseumSerializer(GeoFeatureModelSerializer):
    class Meta:
        model = Museum
        geo_field = "location"
        fields = [
            'name',
            'city',
            'country',
            'latitude',
            'longitude',
            'location',
            'elevation',
            'visitors',
            'admission',
            'established',
            'museum_type',
        ]

class RegionSerializer(GeoFeatureModelSerializer):
    class Meta:
        model = Region
        geo_field = "geometry"
        fields = [
            'name',
            'country',
            'region_code',
            'region_type',
            'geometry',
            'centroid',
            'area_km2',
            'perimeter_km',
            'total_population',
            'population_density',
            'agricultural_area_pct',
            'forest_area_pct',
            'urban_area_pct',
        ]