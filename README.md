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
<img width="382" height="907" alt="image" src="https://github.com/user-attachments/assets/578404bf-425e-4773-b56c-f384d3b7d6f1" />

#### Filtering by visitor count
##### Visitor count greater than 150,000
<img width="1900" height="911" alt="image" src="https://github.com/user-attachments/assets/e5694355-497e-4b52-9c9c-0dfee1c49291" />
<img width="1901" height="908" alt="image" src="https://github.com/user-attachments/assets/f9bcc5af-653b-44c8-bfa2-ac04e0c3ca05" />

##### Visitor count less than 150,000
<img width="1897" height="912" alt="image" src="https://github.com/user-attachments/assets/49096b52-534c-4a4b-8d01-79538c33b848" />
<img width="1897" height="910" alt="image" src="https://github.com/user-attachments/assets/5f6cd06e-962a-40ad-b8f4-3e1cb1b3c28a" />

##### Visitor count between 10,000 and 100,000
<img width="1897" height="912" alt="image" src="https://github.com/user-attachments/assets/104b7d34-e92c-4cd8-8364-a2783e28e0ac" />
<img width="1901" height="910" alt="image" src="https://github.com/user-attachments/assets/b967ad1b-b3b6-49e4-8c15-a24bff547238" />

#### Filtering by admission price
##### Admission greater than €15
<img width="1900" height="911" alt="image" src="https://github.com/user-attachments/assets/1ce47975-e424-4e75-9113-142927152525" />
<img width="1897" height="908" alt="image" src="https://github.com/user-attachments/assets/08e705bd-62cf-48c5-b50a-eb963c1383e5" />

##### Admission less than €15
<img width="1900" height="907" alt="image" src="https://github.com/user-attachments/assets/31923b98-f913-4c97-9bb9-39730801dd47" />
<img width="1900" height="908" alt="image" src="https://github.com/user-attachments/assets/a7661b9f-d53f-45f6-b91d-c2f7a5a89600" />

##### Admission between €5 and €15
<img width="1897" height="912" alt="image" src="https://github.com/user-attachments/assets/bcd13656-a7e3-4de7-88a9-213b8befd269" />
<img width="1901" height="910" alt="image" src="https://github.com/user-attachments/assets/b1224ff9-87b3-4aa8-9479-90e4913b1381" />

#### Filtering by year of establishment
##### Established after 2000
<img width="1900" height="910" alt="image" src="https://github.com/user-attachments/assets/3ddaf320-a103-4889-8678-6a769e0344db" />
<img width="1896" height="910" alt="image" src="https://github.com/user-attachments/assets/2a01833e-ff81-4081-bc0d-5672f962a775" />

##### Established before 2000
<img width="1900" height="910" alt="image" src="https://github.com/user-attachments/assets/05521148-6518-41f4-8d61-a522861b7c38" />
<img width="1901" height="905" alt="image" src="https://github.com/user-attachments/assets/ca147fba-2e5d-4be6-a383-55ddc09be3b4" />

##### Established between 1900 and 2000
<img width="1897" height="911" alt="image" src="https://github.com/user-attachments/assets/13066688-f541-4760-8ddb-ffafb7d9ae8f" />
<img width="1897" height="908" alt="image" src="https://github.com/user-attachments/assets/fe2cc1ed-06fd-46bd-aa26-48ebcc425087" />

#### Filtering by city - Dublin
<img width="1900" height="910" alt="image" src="https://github.com/user-attachments/assets/02425f24-d53e-4fb5-af1d-00f8b3df658c" />
<img width="1897" height="908" alt="image" src="https://github.com/user-attachments/assets/340520a2-4531-452c-842e-1d179a21a2b0" />

#### Filtering by museum type - Natural History
<img width="1900" height="911" alt="image" src="https://github.com/user-attachments/assets/a51b0f06-ca17-4388-b790-415f8d9d17eb" />
<img width="1897" height="910" alt="image" src="https://github.com/user-attachments/assets/a5933a6d-d9d6-4341-b3c3-0d8aa74917bb" />

#### Spatial query - Museums nearby Arklow Heritage Museum
<img width="1897" height="912" alt="image" src="https://github.com/user-attachments/assets/9e2a69c8-6019-488d-8aaf-f6798eff9f99" />
<img width="1901" height="911" alt="image" src="https://github.com/user-attachments/assets/828c40c7-4d85-462a-9c46-da33811b3d6c" />

#### Spatial query - Weather at Arklow Heritage Museum
<img width="1897" height="910" alt="image" src="https://github.com/user-attachments/assets/124d6901-cf9c-4164-858b-c582045d2e63" />
<img width="1897" height="912" alt="image" src="https://github.com/user-attachments/assets/9cac6cb1-2ca2-4762-bc5f-70bf50a77168" />

### Region filters
<img width="367" height="602" alt="image" src="https://github.com/user-attachments/assets/e7f3b997-6b6f-4365-b0f1-79be19460e25" />
<img width="373" height="600" alt="image" src="https://github.com/user-attachments/assets/e10c0554-e3d0-4246-b8b1-3317a3e7145a" />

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
