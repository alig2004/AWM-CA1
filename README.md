# Application description and features

# Set-up instructions
1. Clone this repository<br>
   `git clone https://github.com/alig2004/AWM-CA1.git`
2. Navigate to the clone
3. Navigate into museums_mapping folder
4. Launch docker desktop
5. Build the container<br>
   `docker compose build`<br>
   `docker compose up -d`
6. Check that all aspects are running<br>
   `docker compose ps`<br>
   This should return something like the following:<br>
   <img width="1827" height="167" alt="Screenshot 2026-12-08 201052" src="https://github.com/user-attachments/assets/a7f41e7f-d651-4226-beee-ac2fe60291d8" />

7. Add to database <br>
   There are three different ways to add to the database: <br>
   1. Adding museums<br>
      `docker compose run --rm web python manage.py populate_museums --count [m]`<br>
      Where [m] is the number of museums to be added to the database
   2. Adding regions<br>
      `docker compose run --rm web python manage.py populate_regions --count [r]`<br>
      Where [r] is the number of regions to be added to the database
   3. Adding both<br>
      `docker compose run --rm web python manage.py populate_all --museums [m] --regions [r]`<br>
      Where [m] is the number of museums to be added to the database and [r] is the number of regions

   The `--clear` command can be added before the number of museums/regions in any of these commands to clear the existing items, while running without it will add new items on top of those already in the database.
   
8. Launch the site<br>
   Open your browser and input the following URL:<br>
   `localhost:8000`

# Technology stack
Python<br>
Django<br>
Django REST framework<br>
Django REST framework GIS<br>
PostGreSQL<br>
PostGIS<br>
HTML<br>
CSS<br>
JavaScript<br>
Bootstrap<br>
GeoJSON<br>
Docker<br>
Git/Github<br>
PGAdmin<br>
Leaflet<br>
Django Environ<br>
drf-spectacular<br>
pytest<br>
psycopg[binary]<br>
django-environ<br>
shapely<br>
gunicorn<br>
django-filter<br>
django-cors-headers<br>
django-extensions<br>
requests<br>
pytest-django<br>
factory-boy<br>
nginx<br>

# Screenshots
Within the following screenshots, a database of 100 museums and 50 regions have been loaded in:
   Museums: 21 pre-input, 79 generated<br>
   Regions: 47 pre-input, 3 generated<br>

## Dashboard
### Upon first load - Not logged in
<img width="1901" height="911" alt="Screenshot 2026-12-08 205632" src="https://github.com/user-attachments/assets/abee4517-7994-47c8-b3d9-72dee827aec2" />
<img width="1897" height="440" alt="image" src="https://github.com/user-attachments/assets/16e3a837-ceea-43a1-b909-da774b3fa109" />

### Upon first load - Logged in
<img width="1901" height="912" alt="image" src="https://github.com/user-attachments/assets/faa03496-65ca-4ea8-9980-d068f69e0f78" />
<img width="1897" height="637" alt="image" src="https://github.com/user-attachments/assets/4125d5da-739f-4019-a75d-f6f35ac04ee7" />

### With OSM map toggled
<img width="1395" height="747" alt="image" src="https://github.com/user-attachments/assets/e7156635-c03b-49ef-b5c3-ebdccfdc9ad5" />

### Map Layers - Show All Museums and Show All Regions toggled
<img width="1897" height="912" alt="image" src="https://github.com/user-attachments/assets/27f0c756-16c5-490b-951a-6ce653f0dd5b" />

### Map Layers - Show All Museums toggled, Show All Regions untoggled
<img width="1901" height="910" alt="image" src="https://github.com/user-attachments/assets/c9953ad9-ed6d-4e3e-8925-1bd4c33da446" />

### Map Layers - Show All Regions toggled, Show All Regions toggled
<img width="1897" height="910" alt="image" src="https://github.com/user-attachments/assets/656bf917-6968-46c9-ad12-f940a0678395" />

### Map Layers - Show All Regions and Show All Regions untoggled
<img width="1901" height="911" alt="image" src="https://github.com/user-attachments/assets/2783b10c-bf5e-4ff7-9542-d4c057888b5f" />

### Clicking on a museum
<img width="1397" height="750" alt="image" src="https://github.com/user-attachments/assets/c6fd9955-3981-4c5c-b600-94241c2c8f2f" />

### Clicking on a region
<img width="1393" height="747" alt="image" src="https://github.com/user-attachments/assets/03aef399-9457-4d37-877e-69404bb59ddd" />


## Filtering 
### Museum filters

#### Filtering by visitor count
##### Visitor count greater than 150,000

##### Visitor count less than 150,000

##### Visitor count between 10,000 and 100,000

#### Filtering by admission price
##### Admission greater than €15

##### Admission less than €15

##### Admission between €5 and €15

#### Filtering by year of establishment
##### Established after 2000

##### Established before 2000

##### Established between 1900 and 2000

#### Filtering by city - Dublin

#### Filtering by museum type - Natural History

#### Spatial query - Museums nearby Famine Warhouse 1848

#### Spatial query - Weather at Famine Warhouse 1848

### Region filters

#### Filtering by population count
##### Population count greater than 

##### Population count less than 

##### Population count between  and 

#### Filtering by population density
##### Density greater than 

##### Density less than 

##### Density between 

#### Filtering by area
##### Area greater than

##### Area less than

##### Area between  and 

#### Filtering by land-use
##### Agricultural use greater than

##### Forest use greater than

##### Urban use greater than

#### Filtering by region type - 

# Issues and limitations
1. Unable to read opening and closing hours <br>
   <img width="303" height="47" alt="image" src="https://github.com/user-attachments/assets/ea136a43-6e7b-4802-84b2-5b60fd4d0fee" /><br>
   Opening and closing hours don't appear, instead showing as Unknown

2. Only one spatial query - nearby() <br>
   I was unable to find enough time to get multiple spatial queries working, therefore only one exists. Given more time I was going to implement a way to set a bounding box and find museums within this space, but this idea had to be scrapped.

3. Minimal real data <br>
   Due to a lack of datasets, the only real museum data I was able to add to populate_museums.py were 21 Irish museums, with the rest being randomly generated. Given enough time I would have liked to do other European museums, but the lack or pre-formatted data made this difficult and ultimately not worth the time.

# Architecture diagram
<img width="565" height="698" alt="image" src="https://github.com/user-attachments/assets/57161dfb-5092-463c-a2d4-f000fcd98396" />

# Database schema
<img width="765" height="343" alt="image" src="https://github.com/user-attachments/assets/52ad435f-5cdc-4d54-8607-e9fe21b14a0b" />
