-- V33 doit être conservée et appliquée avant V34.
-- Catalogue fourni : 155 lieux / 50 destinations.
-- 148 repères publiés ; 7 expériences sans lieu précis.
-- Les coordonnées déjà renseignées ne sont jamais remplacées.
-- @zone et @trace sont développés en notes lisibles lors de l'UPDATE.
-- Les sources sont conservées en commentaires, sans appel externe à l'exécution.

ALTER TABLE destination_highlights
    ADD COLUMN location_note VARCHAR(255);

WITH locations(
               destination_slug,
               highlight_name,
               latitude,
               longitude,
               location_note
    ) AS (
    VALUES
        -- Marrakech
        ('marrakech', 'Jemaa el-Fna', 31.625833, -7.989444, NULL), -- https://en.wikipedia.org/wiki/Jemaa_el-Fnaa
        ('marrakech', 'Jardin Majorelle', 31.64139, -8.00306, NULL), -- https://fr.wikipedia.org/wiki/Jardin_Majorelle
        ('marrakech', 'Médina et souks', 31.63139, -7.98667, '@zone'), -- https://fr.wikipedia.org/wiki/M%C3%A9dina_de_Marrakech
        ('marrakech', 'Palais Bahia', 31.621592, -7.982231, NULL), -- https://en.wikipedia.org/wiki/Bahia_Palace

        -- Kyoto
        ('kyoto', 'Fushimi Inari-taisha', 34.967222, 135.772778, NULL), -- https://en.wikipedia.org/wiki/Fushimi_Inari-taisha
        ('kyoto', 'Kiyomizu-dera', 34.995, 135.785, NULL), -- https://en.wikipedia.org/wiki/Kiyomizu-dera
        ('kyoto', 'Gion', 35.003496, 135.775051, '@zone'), -- https://en.wikipedia.org/wiki/Gion
        ('kyoto', 'Arashiyama', 35.015096, 135.670667, '@zone'), -- https://en.wikipedia.org/wiki/Arashiyama

        -- Montréal
        ('montreal', 'Vieux-Montréal', 45.505, -73.555, '@zone'), -- https://en.wikipedia.org/wiki/Old_Montreal
        ('montreal', 'Mont Royal', 45.506389, -73.588889, NULL), -- https://en.wikipedia.org/wiki/Mount_Royal
        ('montreal', 'Marché Jean-Talon', 45.5359, -73.6152, NULL), -- https://www.wikidata.org/wiki/Q3289794
        ('montreal', 'Basilique Notre-Dame', 45.504444, -73.556111, NULL), -- https://en.wikipedia.org/wiki/Notre-Dame_Basilica_(Montreal)

        -- Lisbonne
        ('lisbonne', 'Alfama', 38.712222, -9.13, '@zone'), -- https://en.wikipedia.org/wiki/Alfama
        ('lisbonne', 'Belém', 38.699, -9.209, '@zone'), -- https://en.wikipedia.org/wiki/Bel%C3%A9m,_Lisbon
        ('lisbonne', 'Miradouro da Senhora do Monte', 38.718889, -9.132778, NULL), -- https://www.wikidata.org/wiki/Q6813351
        ('lisbonne', 'LX Factory', 38.70351, -9.17882, NULL), -- https://pt.wikipedia.org/wiki/LX_Factory

        -- Reykjavik
        ('reykjavik', 'Hallgrímskirkja', 64.1417, -21.9266, NULL), -- https://en.wikipedia.org/wiki/Hallgr%C3%ADmskirkja
        ('reykjavik', 'Harpa', 64.150278, -21.9325, NULL), -- https://en.wikipedia.org/wiki/Harpa_(concert_hall)
        ('reykjavik', 'Sun Voyager', 64.147597, -21.922311, NULL), -- https://en.wikipedia.org/wiki/The_Sun_Voyager
        ('reykjavik', 'Blue Lagoon', 63.88, -22.448056, NULL), -- https://en.wikipedia.org/wiki/Blue_Lagoon_(geothermal_spa)

        -- Bali
        ('bali', 'Rizières de Tegallalang', -8.4333, 115.28, '@zone'), -- https://www.wikidata.org/wiki/Q123510179
        ('bali', 'Uluwatu', -8.828889, 115.085278, 'Repère du temple d’Uluwatu ; pas une entrée ni l’ensemble du littoral.'), -- https://en.wikipedia.org/wiki/Uluwatu_Temple
        ('bali', 'Ubud', -8.507, 115.262, '@zone'), -- https://www.wikidata.org/wiki/Q210654

        -- Zanzibar
        ('zanzibar', 'Stone Town', -6.1624, 39.1913, '@zone'), -- https://en.wikipedia.org/wiki/Stone_Town
        ('zanzibar', 'Nungwi', -5.726, 39.296, '@zone'), -- https://www.wikidata.org/wiki/Q107001344
        ('zanzibar', 'Spice Tour', NULL, NULL, 'Visite générique : ferme ou prestataire à préciser avant de placer un repère.'),

        -- Porto
        ('porto', 'Ribeira', 41.140648, -8.61268, '@zone'), -- https://www.wikidata.org/wiki/Q385283
        ('porto', 'Librairie Lello', 41.146944, -8.614722, NULL), -- https://en.wikipedia.org/wiki/Livraria_Lello
        ('porto', 'Caves de Vila Nova de Gaia', NULL, NULL, 'Plusieurs caves possibles : établissement à préciser avant de placer un repère.'),

        -- Québec
        ('quebec', 'Vieux-Québec', 46.809444, -71.210556, '@zone'), -- https://www.wikidata.org/wiki/Q2114279
        ('quebec', 'Château Frontenac', 46.811944, -71.205, NULL), -- https://en.wikipedia.org/wiki/Ch%C3%A2teau_Frontenac
        ('quebec', 'Chute Montmorency', 46.890833, -71.1475, NULL), -- https://en.wikipedia.org/wiki/Montmorency_Falls

        -- Bergen
        ('bergen', 'Bryggen', 60.397222, 5.323056, '@zone'), -- https://en.wikipedia.org/wiki/Bryggen
        ('bergen', 'Mont Fløyen', 60.39835, 5.34541, NULL), -- https://en.wikipedia.org/wiki/Fl%C3%B8yen
        ('bergen', 'Marché aux poissons', 60.394665, 5.323689, NULL), -- https://bucketlistnorway.com/item/fish-market-in-bergen

        -- Rio de Janeiro
        ('rio-de-janeiro', 'Christ Rédempteur', -22.951944, -43.210556, NULL), -- https://en.wikipedia.org/wiki/Christ_the_Redeemer_(statue)
        ('rio-de-janeiro', 'Ipanema', -22.983611, -43.204444, '@zone'), -- https://en.wikipedia.org/wiki/Ipanema
        ('rio-de-janeiro', 'Pain de Sucre', -22.9494, -43.1567, NULL), -- https://en.wikipedia.org/wiki/Sugarloaf_Mountain

        -- La Nouvelle-Orléans
        ('la-nouvelle-orleans', 'French Quarter', 29.958611, -90.065, '@zone'), -- https://en.wikipedia.org/wiki/French_Quarter
        ('la-nouvelle-orleans', 'Frenchmen Street', 29.96396, -90.05765, 'Repère du secteur musical, près de Palace Market ; pas une salle de concert précise.'), -- https://mapcarta.com/N6559014587
        ('la-nouvelle-orleans', 'Garden District', 29.927778, -90.084722, '@zone'), -- https://en.wikipedia.org/wiki/Garden_District,_New_Orleans

        -- Séville
        ('seville', 'Alcazar de Séville', 37.384426, -5.991187, NULL), -- https://www.wikidata.org/wiki/Q498261
        ('seville', 'Barrio Santa Cruz', 37.385, -5.990278, '@zone'), -- https://en.wikipedia.org/wiki/Santa_Cruz,_Seville
        ('seville', 'Plaza de España', 37.376944, -5.986944, NULL), -- https://en.wikipedia.org/wiki/Plaza_de_Espa%C3%B1a,_Seville

        -- Dubrovnik
        ('dubrovnik', 'Remparts de Dubrovnik', 42.64, 18.108, '@trace'), -- https://www.wikidata.org/wiki/Q931733
        ('dubrovnik', 'Vieille ville', 42.641025, 18.109096, '@zone'), -- https://fr.wikipedia.org/wiki/Vieille_ville_de_Dubrovnik
        ('dubrovnik', 'Île de Lokrum', 42.633333, 18.116667, '@zone'), -- https://en.wikipedia.org/wiki/Lokrum

        -- Luang Prabang
        ('luang-prabang', 'Mont Phousi', 19.890278, 102.136944, NULL), -- https://en.wikipedia.org/wiki/Mount_Phou_Si
        ('luang-prabang', 'Kuang Si', 19.749167, 101.991667, NULL), -- https://en.wikipedia.org/wiki/Kuang_Si_Falls
        ('luang-prabang', 'Temples du centre historique', NULL, NULL, 'Ensemble de temples : lieux à préciser avant de placer des repères individuels.'),

        -- Athènes
        ('athenes', 'Acropole', 37.971667, 23.726111, NULL), -- https://en.wikipedia.org/wiki/Acropolis_of_Athens
        ('athenes', 'Plaka', 37.972222, 23.730556, '@zone'), -- https://en.wikipedia.org/wiki/Plaka
        ('athenes', 'Mont Lycabette', 37.977778, 23.741667, NULL), -- https://en.wikipedia.org/wiki/Mount_Lycabettus

        -- Bangkok
        ('bangkok', 'Grand Palais', 13.7501, 100.492, NULL), -- https://en.wikipedia.org/wiki/Grand_Palace
        ('bangkok', 'Wat Arun', 13.743611, 100.488889, NULL), -- https://en.wikipedia.org/wiki/Wat_Arun
        ('bangkok', 'Yaowarat', 13.741136, 100.508305, '@trace'), -- https://en.wikipedia.org/wiki/Yaowarat_Road

        -- Chiang Mai
        ('chiang-mai', 'Doi Suthep', 18.80498, 98.92156, 'Repère du temple Wat Phra That Doi Suthep ; pas un départ de randonnée.'), -- https://en.wikipedia.org/wiki/Wat_Phra_That_Doi_Suthep
        ('chiang-mai', 'Vieille ville et temples', 18.786944, 98.986389, 'Repère de la vieille ville près de Wat Chedi Luang ; plusieurs temples dans le secteur.'), -- https://en.wikipedia.org/wiki/Wat_Chedi_Luang
        ('chiang-mai', 'Cours de cuisine thaïe', NULL, NULL, 'Atelier générique : école ou lieu du cours à préciser avant de placer un repère.'),

        -- Dubaï
        ('dubai', 'Burj Khalifa', 25.1972, 55.2742, NULL), -- https://en.wikipedia.org/wiki/Burj_Khalifa
        ('dubai', 'Al Fahidi', 25.263889, 55.3, '@zone'), -- https://en.wikipedia.org/wiki/Al_Bastakiya
        ('dubai', 'Désert de Dubaï', NULL, NULL, 'Zone très étendue : site ou départ de l’excursion à préciser avant de placer un repère.'),

        -- Hanoï
        ('hanoi', 'Vieux quartier', 21.035796, 105.851062, 'Repère du Vieux quartier, près du temple Bạch Mã ; pas un parcours de visite.'), -- https://vi.wikipedia.org/wiki/%C4%90%E1%BB%81n_B%E1%BA%A1ch_M%C3%A3
        ('hanoi', 'Lac Hoàn Kiếm', 21.028889, 105.8525, NULL), -- https://en.wikipedia.org/wiki/Ho%C3%A0n_Ki%E1%BA%BFm_Lake
        ('hanoi', 'Temple de la Littérature', 21.028611, 105.835556, NULL), -- https://en.wikipedia.org/wiki/Temple_of_Literature,_Hanoi

        -- Istanbul
        ('istanbul', 'Sainte-Sophie', 41.008333, 28.98, NULL), -- https://en.wikipedia.org/wiki/Hagia_Sophia
        ('istanbul', 'Grand Bazar', 41.010581, 28.967933, NULL), -- https://en.wikipedia.org/wiki/Grand_Bazaar,_Istanbul
        ('istanbul', 'Croisière sur le Bosphore', NULL, NULL, 'Expérience sans embarcadère indiqué : départ à préciser avant de placer un repère.'),

        -- Naples
        ('naples', 'Spaccanapoli', 40.84572, 14.2471, '@trace'), -- https://mapcarta.com/36017986
        ('naples', 'Pompéi', 40.75, 14.486111, '@zone'), -- https://en.wikipedia.org/wiki/Pompeii
        ('naples', 'Front de mer et Castel dell’Ovo', 40.827778, 14.248056, 'Repère de Castel dell’Ovo ; le tracé de la promenade du front de mer n’est pas représenté.'), -- https://en.wikipedia.org/wiki/Castel_dell%27Ovo

        -- Prague
        ('prague', 'Pont Charles', 50.086389, 14.411944, NULL), -- https://en.wikipedia.org/wiki/Charles_Bridge
        ('prague', 'Château de Prague', 50.09, 14.4, NULL), -- https://en.wikipedia.org/wiki/Prague_Castle
        ('prague', 'Malá Strana', 50.088056, 14.403889, '@zone'), -- https://en.wikipedia.org/wiki/Mal%C3%A1_Strana

        -- Tokyo
        ('tokyo', 'Sensō-ji', 35.714722, 139.79675, NULL), -- https://en.wikipedia.org/wiki/Sens%C5%8D-ji
        ('tokyo', 'Shibuya', 35.659444, 139.700556, '@zone'), -- https://en.wikipedia.org/wiki/Shibuya
        ('tokyo', 'Meiji-jingū', 35.676111, 139.699167, NULL), -- https://en.wikipedia.org/wiki/Meiji_Shrine

        -- Vancouver
        ('vancouver', 'Stanley Park', 49.3, -123.14, '@zone'), -- https://en.wikipedia.org/wiki/Stanley_Park
        ('vancouver', 'Granville Island', 49.270833, -123.134167, '@zone'), -- https://en.wikipedia.org/wiki/Granville_Island
        ('vancouver', 'Capilano Suspension Bridge', 49.342874, -123.115129, NULL), -- https://en.wikipedia.org/wiki/Capilano_Suspension_Bridge

        -- Amsterdam
        ('amsterdam', 'Canaux du Jordaan', 52.376389, 4.881667, '@zone'), -- https://en.wikipedia.org/wiki/Jordaan
        ('amsterdam', 'Rijksmuseum', 52.36, 4.8853, NULL), -- https://en.wikipedia.org/wiki/Rijksmuseum
        ('amsterdam', 'Vondelpark', 52.358, 4.868, '@zone'), -- https://en.wikipedia.org/wiki/Vondelpark

        -- Copenhague
        ('copenhague', 'Nyhavn', 55.679722, 12.590556, '@zone'), -- https://en.wikipedia.org/wiki/Nyhavn
        ('copenhague', 'Jardins de Tivoli', 55.673611, 12.568333, NULL), -- https://en.wikipedia.org/wiki/Tivoli_Gardens
        ('copenhague', 'Nørrebro', 55.696944, 12.548056, '@zone'), -- https://en.wikipedia.org/wiki/N%C3%B8rrebro

        -- Édimbourg
        ('edimbourg', 'Royal Mile', 55.950556, -3.185556, '@trace'), -- https://en.wikipedia.org/wiki/Royal_Mile
        ('edimbourg', 'Château d’Édimbourg', 55.948611, -3.200833, NULL), -- https://en.wikipedia.org/wiki/Edinburgh_Castle
        ('edimbourg', 'Arthur’s Seat', 55.944167, -3.161944, NULL), -- https://en.wikipedia.org/wiki/Arthur%27s_Seat

        -- Vienne
        ('vienne', 'Schönbrunn', 48.184516, 16.311865, NULL), -- https://en.wikipedia.org/wiki/Sch%C3%B6nbrunn_Palace
        ('vienne', 'Innere Stadt', 48.209722, 16.37, '@zone'), -- https://en.wikipedia.org/wiki/Innere_Stadt
        ('vienne', 'Naschmarkt', 48.198889, 16.363611, NULL), -- https://en.wikipedia.org/wiki/Naschmarkt

        -- New York
        ('new-york', 'Central Park', 40.782222, -73.965278, '@zone'), -- https://en.wikipedia.org/wiki/Central_Park
        ('new-york', 'Brooklyn Bridge', 40.7057, -73.9964, NULL), -- https://en.wikipedia.org/wiki/Brooklyn_Bridge
        ('new-york', 'Metropolitan Museum of Art', 40.7794, -73.9631, NULL), -- https://en.wikipedia.org/wiki/Metropolitan_Museum_of_Art

        -- San Francisco
        ('san-francisco', 'Golden Gate Bridge', 37.819722, -122.478611, NULL), -- https://en.wikipedia.org/wiki/Golden_Gate_Bridge
        ('san-francisco', 'Ferry Building', 37.7955, -122.3937, NULL), -- https://en.wikipedia.org/wiki/San_Francisco_Ferry_Building
        ('san-francisco', 'Mission District', 37.76, -122.42, '@zone'), -- https://en.wikipedia.org/wiki/Mission_District,_San_Francisco

        -- Sydney
        ('sydney', 'Sydney Opera House', -33.85681, 151.21514, NULL), -- https://en.wikipedia.org/wiki/Sydney_Opera_House
        ('sydney', 'Bondi to Coogee Walk', -33.891111, 151.274167, 'Repère côté Bondi Beach ; ni départ exact ni tracé complet de la promenade.'), -- https://en.wikipedia.org/wiki/Bondi_Beach
        ('sydney', 'The Rocks', -33.85985, 151.20901, '@zone'), -- https://en.wikipedia.org/wiki/The_Rocks,_New_South_Wales

        -- Auckland
        ('auckland', 'Mount Eden', -36.877, 174.764, NULL), -- https://en.wikipedia.org/wiki/Maungawhau_%2F_Mount_Eden
        ('auckland', 'Waiheke Island', -36.8, 175.1, '@zone'), -- https://www.wikidata.org/wiki/Q909136
        ('auckland', 'Viaduct Harbour', -36.843534, 174.760015, '@zone'), -- https://en.wikipedia.org/wiki/Viaduct_Harbour

        -- Queenstown
        ('queenstown', 'Lake Wakatipu', -45.05, 168.5, '@zone'), -- https://en.wikipedia.org/wiki/Lake_Wakatipu
        ('queenstown', 'Skyline Gondola', -45.028549, 168.656235, 'Repère indicatif du site Skyline ; pas une entrée ou une station garantie.'), -- https://www.wikidata.org/wiki/Q106362263
        ('queenstown', 'Glenorchy Road', -45.02837, 168.42007, 'Repère du secteur de Bennetts Bluff ; pas un parking ni le tracé complet de la route.'), -- https://www.wikidata.org/wiki/Q31712648

        -- Singapour
        ('singapour', 'Gardens by the Bay', 1.284722, 103.865, '@zone'), -- https://en.wikipedia.org/wiki/Gardens_by_the_Bay
        ('singapour', 'Maxwell Food Centre', 1.280331, 103.844747, NULL), -- https://en.wikipedia.org/wiki/Maxwell_Food_Centre
        ('singapour', 'Kampong Glam', 1.301972, 103.860944, '@zone'), -- https://www.wikidata.org/wiki/Q4251481

        -- Amman
        ('amman', 'Citadelle d’Amman', 31.9547, 35.9343, NULL), -- https://www.wikidata.org/wiki/Q3157009
        ('amman', 'Théâtre romain', 31.951694, 35.939306, NULL), -- https://en.wikipedia.org/wiki/Roman_Theatre_(Amman)
        ('amman', 'Rainbow Street', 31.950618, 35.923107, '@trace'), -- https://en.wikipedia.org/wiki/Rainbow_Street

        -- Buenos Aires
        ('buenos-aires', 'San Telmo', -34.620556, -58.371667, '@zone'), -- https://en.wikipedia.org/wiki/San_Telmo,_Buenos_Aires
        ('buenos-aires', 'La Boca', -34.635556, -58.364722, '@zone'), -- https://en.wikipedia.org/wiki/La_Boca
        ('buenos-aires', 'Recoleta', -34.590556, -58.390556, '@zone'), -- https://en.wikipedia.org/wiki/Recoleta,_Buenos_Aires

        -- Kuala Lumpur
        ('kuala-lumpur', 'Tours Petronas', 3.1578, 101.7117, NULL), -- https://en.wikipedia.org/wiki/Petronas_Towers
        ('kuala-lumpur', 'Batu Caves', 3.2374, 101.6839, NULL), -- https://en.wikipedia.org/wiki/Batu_Caves
        ('kuala-lumpur', 'Jalan Alor', 3.14587, 101.70891, '@trace'), -- https://my.2markers.com/1336002

        -- Le Caire
        ('le-caire', 'Pyramides de Gizeh', 29.976111, 31.132778, '@zone'), -- https://en.wikipedia.org/wiki/Giza_pyramid_complex
        ('le-caire', 'Musée égyptien', 30.047778, 31.233333, NULL), -- https://en.wikipedia.org/wiki/Egyptian_Museum
        ('le-caire', 'Khan el-Khalili', 30.0475, 31.262222, NULL), -- https://en.wikipedia.org/wiki/Khan_el-Khalili

        -- Le Cap
        ('le-cap', 'Table Mountain', -33.96218, 18.409883, NULL), -- https://en.wikipedia.org/wiki/Table_Mountain
        ('le-cap', 'Bo-Kaap', -33.920833, 18.415278, '@zone'), -- https://en.wikipedia.org/wiki/Bo-Kaap
        ('le-cap', 'Cape Point', -34.357222, 18.4975, '@zone'), -- https://en.wikipedia.org/wiki/Cape_Point

        -- Lima
        ('lima', 'Miraflores', -12.1175, -77.043056, '@zone'), -- https://en.wikipedia.org/wiki/Miraflores_District,_Lima
        ('lima', 'Barranco', -12.141667, -77.016667, '@zone'), -- https://en.wikipedia.org/wiki/Barranco_District
        ('lima', 'Huaca Pucllana', -12.111111, -77.033889, NULL), -- https://en.wikipedia.org/wiki/Huaca_Pucllana

        -- Mexico City
        ('mexico-city', 'Centro Histórico', 19.432778, -99.133056, '@zone'), -- https://www.wikidata.org/wiki/Q2146288
        ('mexico-city', 'Coyoacán', 19.35, -99.162222, '@zone'), -- https://en.wikipedia.org/wiki/Coyoac%C3%A1n
        ('mexico-city', 'Musée national d’anthropologie', 19.4261, -99.1861, NULL), -- https://en.wikipedia.org/wiki/National_Museum_of_Anthropology_(Mexico)

        -- Osaka
        ('osaka', 'Dōtonbori', 34.668708, 135.501308, '@trace'), -- https://en.wikipedia.org/wiki/D%C5%8Dtonbori
        ('osaka', 'Château d’Osaka', 34.687222, 135.525833, NULL), -- https://en.wikipedia.org/wiki/Osaka_Castle
        ('osaka', 'Kuromon Ichiba', 34.665328, 135.506979, NULL), -- https://www.wikidata.org/wiki/Q10855506

        -- Séoul
        ('seoul', 'Gyeongbokgung', 37.579884, 126.9768, NULL), -- https://en.wikipedia.org/wiki/Gyeongbokgung
        ('seoul', 'Bukchon Hanok Village', 37.583056, 126.983611, '@zone'), -- https://en.wikipedia.org/wiki/Bukchon_Hanok_Village
        ('seoul', 'Hongdae', 37.555278, 126.923333, '@zone'), -- https://en.wikipedia.org/wiki/Hongdae_(area)

        -- Taipei
        ('taipei', 'Taipei 101', 25.0336, 121.5647, NULL), -- https://en.wikipedia.org/wiki/Taipei_101
        ('taipei', 'Marché de nuit de Shilin', 25.0866, 121.5254, NULL), -- https://en.wikipedia.org/wiki/Shilin_Night_Market
        ('taipei', 'Beitou', 25.136667, 121.507222, 'Repère du secteur thermal près du musée des sources chaudes ; pas un établissement de bains.'), -- https://en.wikipedia.org/wiki/Beitou_Hot_Spring_Museum

        -- Essaouira
        ('essaouira', 'Médina d’Essaouira', 31.5144, -9.7689, '@zone'), -- https://en.wikipedia.org/wiki/Medina_of_Essaouira
        ('essaouira', 'Port de pêche', 31.509008, -9.77427, '@zone'), -- https://fr.wikipedia.org/wiki/Port_d%27Essaouira
        ('essaouira', 'Plage d’Essaouira', 31.5089, -9.77, 'Repère indicatif du secteur nord de la plage de Tagharte ; pas une entrée précise.'), -- https://travel-surf.com/spot/essaouira-plage-tagharte

        -- Mascate
        ('mascate', 'Grande Mosquée du Sultan Qaboos', 23.583889, 58.389167, NULL), -- https://en.wikipedia.org/wiki/Sultan_Qaboos_Grand_Mosque
        ('mascate', 'Mutrah Corniche', 23.620311, 58.564538, 'Repère du front de mer près du souk ; le tracé complet de la corniche n’est pas représenté.'), -- https://ssmtour.com/oman/muscat/mutrah-corniche
        ('mascate', 'Souk de Mutrah', 23.61922, 58.5638, NULL), -- https://www.wikidata.org/wiki/Q87834530

        -- Medellín
        ('medellin', 'Comuna 13', 6.25635, -75.62139, '@zone'), -- https://www.wikidata.org/wiki/Q5780440
        ('medellin', 'Metrocable', NULL, NULL, 'Réseau de plusieurs lignes : ligne et station à préciser avant de placer un repère.'),
        ('medellin', 'Jardin botanique', 6.270833, -75.563611, NULL), -- https://en.wikipedia.org/wiki/Botanical_Garden_of_Medell%C3%ADn

        -- Santiago
        ('santiago', 'Cerro San Cristóbal', -33.420344, -70.629896, NULL), -- https://en.wikipedia.org/wiki/San_Crist%C3%B3bal_Hill
        ('santiago', 'Barrio Lastarria', -33.438333, -70.640278, '@zone'), -- https://en.wikipedia.org/wiki/Barrio_Lastarria
        ('santiago', 'La Chascona', -33.431111, -70.634444, NULL), -- https://en.wikipedia.org/wiki/La_Chascona

        -- Tel Aviv
        ('tel-aviv', 'Promenade de Tel Aviv', 32.076847, 34.765956, '@trace'), -- https://en.wikipedia.org/wiki/Tel_Aviv_Promenade
        ('tel-aviv', 'Jaffa', 32.052222, 34.753056, '@zone'), -- https://en.wikipedia.org/wiki/Jaffa
        ('tel-aviv', 'Carmel Market', 32.068683, 34.769047, NULL) -- https://en.wikipedia.org/wiki/Carmel_Market
)
UPDATE destination_highlights AS highlight
SET latitude = location.latitude,
    longitude = location.longitude,
    location_note = COALESCE(
            highlight.location_note,
            CASE location.location_note
                WHEN '@zone' THEN
                    'Repère indicatif du secteur ; pas une adresse ni une entrée précise.'
                WHEN '@trace' THEN
                    'Repère indicatif ; le tracé complet n’est pas représenté.'
                ELSE COALESCE(
                        location.location_note,
                        'Repère indicatif du lieu ; il ne désigne pas une entrée garantie.'
                     )
                END
                    ),
    updated_at = now()
    FROM destinations AS destination, locations AS location
WHERE highlight.destination_id = destination.id
  AND destination.slug = location.destination_slug
  AND highlight.name = location.highlight_name
  AND highlight.latitude IS NULL
  AND highlight.longitude IS NULL;
