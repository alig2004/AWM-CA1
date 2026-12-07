from django import forms
from datetime import datetime as dt

class MuseumAttributesForm(forms.Form):
    name = forms.CharField(max_length=100)
    city = forms.CharField(max_length=100)
    country = forms.CharField(max_length=100)

    #other information
    visitors = forms.IntegerField(min_value=0, max_value=9223372036854775807) #annual visitors -> max is largest integer that django can handle
    admission = forms.FloatField(min_value=0) #price of admission for an adult
    established = forms.IntegerField(min_value=0, max_value=dt.now().year) #year of establishment

class MuseumCreateForm(forms.Form):
    lat = forms.FloatField(min_value=-90, max_value=90)
    lng = forms.FloatField(min_value=-180, max_value=180)