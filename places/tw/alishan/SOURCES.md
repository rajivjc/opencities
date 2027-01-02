# Sources for Alishan

## Map, ground and woods

- **OpenStreetMap contributors** (ODbL-1.0, https://www.openstreetmap.org/copyright): the railway with its switchbacks, tunnels and bridges, roads, trails, stairs, water, names, about 350 buildings, and the heights of 46 famous old trees, among them the 45 m of the Xianglin Sacred Tree.
- **Department of Land Administration, Ministry of the Interior** (內政部地政司), 20 m digital terrain model of 2024, through Mapterhorn (Open Government Data License, version 1.0, https://data.gov.tw/en/datasets/169807): ground heights. We shaped the ground under the temple and the station.
- **Terrain Tiles** (https://github.com/tilezen/joerd/blob/master/docs/attribution.md): ground heights along the water.
- **Meta and World Resources Institute, Canopy Height Maps v2** (CC BY 4.0, https://registry.opendata.aws/dataforgood-fb-forestsv2/): where trees stand and how tall they are.
- **Copernicus Sentinel-2** of 16 April 2025, scene `S2A_MSIL2A_20250416T023131_R046_T51QTG_20250416T070916`, and far in the south of 4 April 2024, scene `S2B_MSIL2A_20240404T022529_R046_T51QTF_20240404T064142`: the ground photo.

## Buildings in public places

Article 58 of the Copyright Act (https://law.moj.gov.tw/ENG/LawClass/LawAll.aspx?pcode=J0070017) lets anyone use architectural works that stand permanently in public places, except to build them again, to copy a sculpture as a sculpture, or to sell mere copies of artistic works. That is our careful reading, not legal advice. The dragons and figures on the temple, its carved pillars, paintings and all signs are left out.

## Photos looked at for the landmarks

All are from Wikimedia Commons. Most were seen as copies in the Google Landmarks Dataset v2. No photo is part of the map. Everything is drawn in `site/scripts/art/alishan.mjs`, with roofs, railings and brackets from `sun-moon-lake-temples.mjs`.

1. **Shouzhen Temple (`w686462889`)**
   - `Shouzhen Temple 01.jpg` by Bernard Gagnon, GFDL, CC BY-SA 3.0, https://commons.wikimedia.org/wiki/File:Shouzhen_Temple_01.jpg
   - `Shouzhen Temple 02.jpg` by Bernard Gagnon, GFDL, CC BY-SA 3.0, https://commons.wikimedia.org/wiki/File:Shouzhen_Temple_02.jpg
   - `Shouzhen Temple 03.jpg` by Bernard Gagnon, GFDL, CC BY-SA 3.0, https://commons.wikimedia.org/wiki/File:Shouzhen_Temple_03.jpg
   - `Shouzhen Temple 04.jpg` by Bernard Gagnon, GFDL, CC BY-SA 3.0, https://commons.wikimedia.org/wiki/File:Shouzhen_Temple_04.jpg
   - `Shouzhen Temple 06.jpg` by Bernard Gagnon, GFDL, CC BY-SA 3.0, https://commons.wikimedia.org/wiki/File:Shouzhen_Temple_06.jpg
   - `Alishan Shoujen Temple 01.jpg` by David Chou, CC BY-SA 2.0, https://commons.wikimedia.org/wiki/File:Alishan_Shoujen_Temple_01.jpg
   - `阿里山受鎮宮近景.jpg` by Outlookxp, CC BY-SA 4.0, https://commons.wikimedia.org/wiki/File:%E9%98%BF%E9%87%8C%E5%B1%B1%E5%8F%97%E9%8E%AE%E5%AE%AE%E8%BF%91%E6%99%AF.jpg
   - `阿里山受鎮宮與池水.jpg` by Outlookxp, CC BY-SA 4.0, https://commons.wikimedia.org/wiki/File:%E9%98%BF%E9%87%8C%E5%B1%B1%E5%8F%97%E9%8E%AE%E5%AE%AE%E8%88%87%E6%B1%A0%E6%B0%B4.jpg
   - `阿里山受鎮宮與櫻花斜景.jpg` by Outlookxp, CC BY-SA 4.0, https://commons.wikimedia.org/wiki/File:%E9%98%BF%E9%87%8C%E5%B1%B1%E5%8F%97%E9%8E%AE%E5%AE%AE%E8%88%87%E6%AB%BB%E8%8A%B1%E6%96%9C%E6%99%AF.jpg
   - `阿里山受鎮宮與香林服務區.jpg` by Outlookxp, CC BY-SA 4.0, https://commons.wikimedia.org/wiki/File:%E9%98%BF%E9%87%8C%E5%B1%B1%E5%8F%97%E9%8E%AE%E5%AE%AE%E8%88%87%E9%A6%99%E6%9E%97%E6%9C%8D%E5%8B%99%E5%8D%80.jpg
   - `受鎮宮 Shouzhen Temple - panoramio.jpg` by lienyuan lee, CC BY 3.0, https://commons.wikimedia.org/wiki/File:%E5%8F%97%E9%8E%AE%E5%AE%AE_Shouzhen_Temple_-_panoramio.jpg
   - `阿里山受鎮宮 Shouzhen Temple Alishan - panoramio.jpg` by lienyuan lee, CC BY 3.0, https://commons.wikimedia.org/wiki/File:%E9%98%BF%E9%87%8C%E5%B1%B1%E5%8F%97%E9%8E%AE%E5%AE%AE_Shouzhen_Temple_Alishan_-_panoramio.jpg
2. **Alishan Station (`w344586161`)**, a simple version in plain colors
   - `Alishan Station c. 2023.jpg` by 阿里山林業鐵路及文化資產管理處 (Alishan Forest Railway and Cultural Heritage Office), Government Website Open Information Announcement, https://commons.wikimedia.org/wiki/File:Alishan_Station_c._2023.jpg
   - `Side view of the entrance to Alishan Station.jpg` by 葉俍宏, CC BY-SA 2.0, https://commons.wikimedia.org/wiki/File:Side_view_of_the_entrance_to_Alishan_Station.jpg
3. **Xianglin Sacred Tree (`n4414801217`)**
   - `Sacred Tree Alishan.jpg` by Naplee12, CC BY-SA 3.0, https://commons.wikimedia.org/wiki/File:Sacred_Tree_Alishan.jpg
4. **The pavilion of Sisters Ponds (`w1275994139`)**
   - `Twin pavilions on Elder Sister Lake.jpg` by Felix Filnkoessl, CC BY-SA 2.0, https://commons.wikimedia.org/wiki/File:Twin_pavilions_on_Elder_Sister_Lake.jpg
5. **Zhaoping Station (`w548338239`)**, a simple version in `buildings/w548338239.json`
   - `Zhaoping Station 2023.jpg` by 農業部林業及自然保育署 (Forestry and Nature Conservation Agency), Government Website Open Information Announcement, https://commons.wikimedia.org/wiki/File:Zhaoping_Station_2023.jpg
   - `Zhaoping Station c. 2024 01.jpg` by 阿里山林業鐵路及文化資產管理處 (Alishan Forest Railway and Cultural Heritage Office), Government Website Open Information Announcement, https://commons.wikimedia.org/wiki/File:Zhaoping_Station_c._2024_01.jpg
6. **Trains**: short red and white ones, after
   - `阿里山森林火車 Alishan Forest Train - panoramio.jpg` by lienyuan lee, CC BY 3.0, https://commons.wikimedia.org/wiki/File:%E9%98%BF%E9%87%8C%E5%B1%B1%E6%A3%AE%E6%9E%97%E7%81%AB%E8%BB%8A_Alishan_Forest_Train_-_panoramio.jpg
   - `阿里山小火車 Alishan Forest Train - panoramio (3).jpg` by lienyuan lee, CC BY 3.0, https://commons.wikimedia.org/wiki/File:%E9%98%BF%E9%87%8C%E5%B1%B1%E5%B0%8F%E7%81%AB%E8%BB%8A_Alishan_Forest_Train_-_panoramio_%283%29.jpg
   - `Jushan Line of Alishan Forest Railway.jpg` by Dquai, CC BY-SA 4.0, https://commons.wikimedia.org/wiki/File:Jushan_Line_of_Alishan_Forest_Railway.jpg
