from django.contrib.gis.db import models
from django.contrib.gis.geos import GEOSGeometry
from django.core.validators import MinValueValidator, MaxValueValidator

class Region(models.Model):
    REGION_TYPE_CHOICE = [
        ("country", "Country"),
        ("state", "State/Province"),
        ("county", "County"),
        ("municipality", "Municipality"),
        ("district", "District")
    ]

    #basic information
    name = models.CharField(max_length=100, db_index=True)
    country = models.CharField(max_length=100, db_index=True)
    region_code = models.CharField(max_length=10, unique=True)
    region_type = models.CharField(max_length=50, choices=REGION_TYPE_CHOICE, default='country')

    #geographic data
    geometry = models.MultiPolygonField(srid=4326)
    centroid = models.PointField(srid=4326, null=True, blank=True)
    area_km2 = models.FloatField(validators=[MinValueValidator(0)])
    perimeter_km = models.FloatField(null=True, blank=True)

    #population data
    total_population = models.IntegerField(validators=[MinValueValidator(0)])
    population_density = models.FloatField() #people per km^2
    
    #land usage
    agricultural_area_pct = models.FloatField(null=True, blank=True, validators=[MinValueValidator(0), MaxValueValidator(100)])
    forest_area_pct = models.FloatField(null=True, blank=True, validators=[MinValueValidator(0), MaxValueValidator(100)])
    urban_area_pct = models.FloatField(null=True, blank=True, validators=[MinValueValidator(0), MaxValueValidator(100)])

    #administrative data
    parent_region = models.ForeignKey('self', on_delete=models.CASCADE, null=True, blank=True)
    admin_level = models.IntegerField(default=1) #1=country, 2=state, 3=county, 4=municipality, 5=district

    def save(self, *args, **kwargs):
        #calculate area from geometry if not provided
        if self.geometry and not self.area_km2:
            #transform to equal-area projection for accurate area calculation
            geom_transformed = self.geometry.transform(3857, clone=True)
            self.area_km2 = geom_transformed.area/1000000 #convert m^2 to km^2

        #calculate population density
        if self.total_population and self.area_km2:
            self.population_density = self.total_population/self.area_km2

        #calculate centroid
        if self.geometry:
            self.centroid = self.geometry.centroid
        
        super().save(*args, **kwargs)

    @property
    def museums_count(self):
        #number of museums in the region
        from museums.models import Museum

        return Museum.objects.filter(location__within=self.geometry).count()

    def __str__(self):
        return f"{self.name} ({self.region_type}) - {self.total_population:,}"

    class Meta:
        db_table = 'regions_region'
        unique_together = ['name', 'country', 'region_type']
        indexes = [
            models.Index(fields=['country']),
            models.Index(fields=['region_type']),
            models.Index(fields=['total_population']),
            models.Index(fields=['area_km2'])
        ]