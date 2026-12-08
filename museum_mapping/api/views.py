from rest_framework import viewsets, status
from rest_framework.decorators import action 
from rest_framework.response import Response
from django.contrib.gis.geos import Point
from django.contrib.gis.db.models.functions import Distance
from django.db.models import Count, Avg, Min, Max, Sum

from museums.models import Museum
from regions.models import Region
from .serializers import MuseumSerializer, RegionSerializer

#imports for weather
import requests
from django.conf import settings
from django.http import JsonResponse

#weather api URL
WEATHERMAP_URL = "https://data.api.xweather.com/conditions/closest"


#authentication imports
from users.security import api_login_required

class MuseumViewSet(viewsets.ReadOnlyModelViewSet):
    queryset = Museum.objects.all()
    serializer_class = MuseumSerializer
    pagination_class = None  # Disable pagination for clean GeoJSON

    def get_queryset(self):
        queryset = Museum.objects.all()

        # visitors filters
        visitors_min = self.request.query_params.get('visitors_min')
        visitors_max = self.request.query_params.get('visitors_max')

        if visitors_min:
            queryset = queryset.filter(visitors__gte=visitors_min)
        if visitors_max:
            queryset = queryset.filter(visitors__lte=visitors_max)

        # admission filters
        admission_min = self.request.query_params.get('admission_min')
        admission_max = self.request.query_params.get('admission_max')

        if admission_min:
            queryset = queryset.filter(admission__gte=admission_min)
        if admission_max:
            queryset = queryset.filter(admission__lte=admission_max)

        # establishment filters
        established_min = self.request.query_params.get('established_min')
        established_max = self.request.query_params.get('established_max')

        if established_min:
            queryset = queryset.filter(established__gte=established_min)
        if established_max:
            queryset = queryset.filter(established__lte=established_max)

        # Category filters
        city = self.request.query_params.get('city')
        museum_type = self.request.query_params.get('museum_type')

        if city:
            queryset = queryset.filter(city=city)
        if museum_type:
            queryset = queryset.filter(museum_type=museum_type)

        return queryset

    def list(self, request, *args, **kwargs):
        """Override list to return proper GeoJSON FeatureCollection"""
        queryset = self.get_queryset()
        serializer = self.get_serializer(queryset, many=True)
        return Response(serializer.data)

    @action(detail=False, methods=['get'])
    def statistics(self, request):
        """Get comprehensive cities statistics"""
        queryset = self.get_queryset()

        stats = {
            'total_museums': queryset.count(),
            'total_visitors': queryset.aggregate(Sum('visitors'))['visitors__sum'] or 0,
            'visitor_stats': {
                'min': queryset.aggregate(Min('visitors'))['visitors__min'] or 0,
                'max': queryset.aggregate(Max('visitors'))['visitors__max'] or 0,
                'avg': int(queryset.aggregate(Avg('visitors'))['visitors__avg'] or 0),
            },
            'cities_count': queryset.values('city').distinct().count(),
            'museum_types_distribution': dict(
                queryset.values('museum_type')
                .annotate(count=Count('id'))
                .values_list('museum_type', 'count')
            ),
        }

        return Response(stats)

    @action(detail=False, methods=['get'])
    @api_login_required
    def nearby(self, request):
        """Find museums near a point"""
        lat = request.query_params.get('lat')
        lng = request.query_params.get('lng')
        distance_km = request.query_params.get('distance', 50)

        if not lat or not lng:
            return Response(
                {'error': 'lat and lng parameters are required'},
                status=status.HTTP_400_BAD_REQUEST
            )

        try:
            point = Point(float(lng), float(lat), srid=4326)
            distance_m = float(distance_km) * 1000

            nearby_museums = Museum.objects.filter(
                location__distance_lte=(point, distance_m)
            ).annotate(
                distance=Distance('location', point)
            ).order_by('distance')[1:11]

            serializer = self.get_serializer(nearby_museums, many=True)
            return Response(serializer.data)

        except (ValueError, TypeError):
            return Response(
                {'error': 'Invalid coordinates or distance'},
                status=status.HTTP_400_BAD_REQUEST
            )

    #getting current weather for a museum
    @action(detail=False, methods=['get'])
    @api_login_required
    def get_weather(self, request):
        """Getting current weather for a museum"""
        lat = request.query_params.get('lat')
        lng = request.query_params.get('lng')

        if not lat or not lng:
            return Response(
                {'error': 'lat and lng parameters are required'},
                status=400
            )

        client_id = getattr(settings, 'XWEATHER_CLIENT_ID', None)
        client_secret = getattr(settings, 'XWEATHER_CLIENT_SECRET', None)

        if not client_id or not client_secret:
            return JsonResponse({'error': 'XWeather API credentials (XWEATHER_CLIENT_ID and XWEATHER_CLIENT_SECRET) are not configured'}, status=503)

        params = {
            'p': f"{lat},{lng}",
            'client_id': client_id,
            'client_secret': client_secret,
            'units': 'metric',
        }

        try:
            response = requests.get(WEATHERMAP_URL, params=params, timeout=5)
            response.raise_for_status()
            weather_data = response.json()

            #api returns data nested inside response -> periods
            period = weather_data['response'][0]['periods'][0]

            result = {
                'temp': period.get('tempC'),
                'weather': period.get('weather'),
                'icon': period.get('icon')
            }

            return JsonResponse(result)
        except requests.exceptions.HTTPError as e:
            status = e.response.status_code

            if status == 401:
                message = "XWeather rejected the API credentials"
            else:
                message = f"XWeather return HTTP {status}"
            
            return JsonResponse({'error': message}, status=502)
        except requests.exceptions.RequestException:
            return JsonResponse({'error': 'No response from XWeather'}, status=502)
        except (KeyError, IndexError):
            return JsonResponse({'error': 'Unexpected response format from XWeather'}, status=502)


class RegionViewSet(viewsets.ReadOnlyModelViewSet):
    queryset = Region.objects.all()
    serializer_class = RegionSerializer
    pagination_class = None  # Disable pagination for clean GeoJSON

    def get_queryset(self):
        queryset = Region.objects.all()

        #population filters
        population_min = self.request.query_params.get('population_min')
        population_max = self.request.query_params.get('population_max')

        if population_min:
            queryset = queryset.filter(total_population__gte=population_min)
        if population_max:
            queryset = queryset.filter(total_population__lte=population_max)

        #population density filters
        density_min = self.request.query_params.get('density_min')
        density_max = self.request.query_params.get('density_max')

        if density_min:
            queryset = queryset.filter(population_density__gte=density_min)
        if density_max:
            queryset = queryset.filter(population_density__lte=density_max)

        #area filters
        area_min = self.request.query_params.get('area_min')
        area_max = self.request.query_params.get('area_max')

        if area_min:
            queryset = queryset.filter(area_km2__gte=area_min)
        if area_max:
            queryset = queryset.filter(area_km2__lte=area_max)

        #land use filters
        agri_min = self.request.query_params.get('agri_min')
        forest_min = self.request.query_params.get('forest_min')
        urban_min = self.request.query_params.get('urban_min')

        if agri_min:
            queryset = queryset.filter(agricultural_area_pct__gte=agri_min)
        if forest_min:
            queryset = queryset.filter(forest_area_pct__lte=forest_min)
        if urban_min:
            queryset = queryset.filter(urban_area_pct__lte=urban_min)

        #category filters
        country = self.request.query_params.get('country')
        region_type = self.request.query_params.get('region_type')

        if country:
            queryset = queryset.filter(country=country)
        if region_type:
            queryset = queryset.filter(region_type=region_type)

        return queryset

    def list(self, request, *args, **kwargs):
        """Override list to return proper GeoJSON FeatureCollection"""
        queryset = self.get_queryset()
        serializer = self.get_serializer(queryset, many=True)
        return Response(serializer.data)


    @action(detail=False, methods=['get'])
    def statistics(self, request):
        #Get comprehensive regions statistics
        queryset = self.get_queryset()

        stats = {
            'total_regions': queryset.count(),
            'total_population': queryset.aggregate(Sum('total_population'))['total_population__sum'] or 0,
            'total_area': queryset.aggregate(Sum('area_km2'))['area_km2__sum'] or 0,
            'countries_count': queryset.values('country').distinct().count(),
            'region_types_distribution': dict(
                queryset.values('region_type')
                .annotate(count=Count('id'))
                .values_list('region_type', 'count')
            ),
        }

        return Response(stats)