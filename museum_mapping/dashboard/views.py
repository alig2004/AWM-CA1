from django.shortcuts import render
from django.db.models import Avg, Count, Max, Min, Sum

#model imports
from museums.models import Museum
from regions.models import Region

#imports for weather
import requests
from django.conf import settings
from django.http import JsonResponse

#weather api URL
WEATHERMAP_URL = "https://data.api.xweather.com/conditions/closest"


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


#getting current weather for a museum
def get_weather(request, museum_name):
    try:
        museum = Museum.objects.get(name=museum_name)
    except Museum.DoesNotExist:
        return JsonResponse({'error': 'City not found'}, status=404)

    client_id = getattr(settings, 'WEATHER_CLIENT_ID', None)
    client_secret = getattr(settings, 'WEATHER_CLIENT_SECRET', None)

    if not client_id or not client_secret:
        return JsonResponse({'error': 'XWeather API credentials (XWEATHER_CLIENT_ID and XWEATHER_CLIENT_SECRET) are not configured'}, status=503)

    params = {
        'point': f"{museum.latitude},{museum.longitude}",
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
            'museum': museum.name,
            'city': museum.city,
            'country': museum.country,
            'visitors': museum.visitors,
            'type': museum.museum_type,
            'admission': museum.admission,
            'established': museum.established,
            'opening': museum.time_opened,
            'closing': museum.time_closed,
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