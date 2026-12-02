from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import MuseumViewSet, RegionViewSet

router = DefaultRouter()
router.register(r'museums', MuseumViewSet)
router.register(r'regions', RegionViewSet)

urlpatterns = [
    path('', include(router.urls)),
]