# Sources for Taroko Gorge

## Map, ground, buildings and woods

- **OpenStreetMap contributors** (ODbL-1.0, https://www.openstreetmap.org/copyright): roads, the river, names, all buildings, the line of Zhuilu Cliff and of each bridge.
- **Department of Land Administration, Ministry of the Interior** (內政部地政司), 20 m digital terrain model of 2024, through Mapterhorn (Open Government Data License, version 1.0, https://data.gov.tw/en/datasets/169807): ground heights. We shaped the ground at Eternal Spring Shrine, along its trail and on the road at the arch gate (`builder/taroko.mjs`).
- **Terrain Tiles** along the water.
- **Meta and World Resources Institute, Canopy Height Maps v2** (CC BY 4.0, https://registry.opendata.aws/dataforgood-fb-forestsv2/): where trees stand and how tall they are.
- **Copernicus Sentinel-2** of 14 February 2024, scene `S2B_MSIL2A_20240214T022819_R046_T51QUG_20240214T064747`: the ground photo. It was taken before the earthquake of 3 April 2024, on purpose.

## Buildings in public places

Article 58 of the Copyright Act (https://law.moj.gov.tw/ENG/LawClass/LawAll.aspx?pcode=J0070017) lets anyone use architectural works that stand permanently in public places, except to build them again, to copy a sculpture as a sculpture, or to sell mere copies of artistic works. That is our careful reading, not legal advice. Statues, stone lions, the writing on boards and the murals are left out.

## Photos looked at for the landmarks

All are from Wikimedia Commons. No photo is part of the map. Everything is drawn in `site/scripts/art/taroko.mjs`, with roofs and railings from `sun-moon-lake-temples.mjs`.

1. **Eternal Spring Shrine (`w676607467`) and Changchun Waterfall**
   - `Changchun Shrine 01.jpg` by Bernard Gagnon, GFDL/CC BY-SA-3.0-2.5-2.0-1.0, https://commons.wikimedia.org/wiki/File:Changchun_Shrine_01.jpg
   - `Changchun Shrine 02.jpg` by Bernard Gagnon, GFDL/CC BY-SA-3.0-2.5-2.0-1.0, https://commons.wikimedia.org/wiki/File:Changchun_Shrine_02.jpg
   - `Changchun Shrine 03.jpg` by Bernard Gagnon, GFDL/CC BY-SA-3.0-2.5-2.0-1.0, https://commons.wikimedia.org/wiki/File:Changchun_Shrine_03.jpg
   - `Changchun Shrine 04.jpg` by Bernard Gagnon, GFDL/CC BY-SA-3.0-2.5-2.0-1.0, https://commons.wikimedia.org/wiki/File:Changchun_Shrine_04.jpg
   - `Changchun Shrine 05.jpg` by Bernard Gagnon, GFDL/CC BY-SA 3.0, https://commons.wikimedia.org/wiki/File:Changchun_Shrine_05.jpg
   - `Changchun Shrine Taiwan (38788416074).jpg` by YangChen(TW) from Taichung, TAIWAN, CC BY 2.0, https://commons.wikimedia.org/wiki/File:Changchun_Shrine_Taiwan_%2838788416074%29.jpg
   - `Changchun Shrine in Taroko National Park (5453142497).jpg` by edwin.11, CC BY 2.0, https://commons.wikimedia.org/wiki/File:Changchun_Shrine_in_Taroko_National_Park_%285453142497%29.jpg
   - `Changchun Shrine in Taroko National Park (5453758076).jpg` by edwin.11, CC BY 2.0, https://commons.wikimedia.org/wiki/File:Changchun_Shrine_in_Taroko_National_Park_%285453758076%29.jpg
   - `Changchun Shrine 長春祠 - panoramio.jpg` by lienyuan lee, CC BY 3.0, https://commons.wikimedia.org/wiki/File:Changchun_Shrine_%E9%95%B7%E6%98%A5%E7%A5%A0_-_panoramio.jpg
   - `Eternal Spring Shrine (40871660441).jpg` by David Stanley from Nanaimo, Canada, CC BY 2.0, https://commons.wikimedia.org/wiki/File:Eternal_Spring_Shrine_%2840871660441%29.jpg
   - `Eternal Spring Shrine in Taroko.JPG` by Tommy.In, CC BY-SA 3.0, https://commons.wikimedia.org/wiki/File:Eternal_Spring_Shrine_in_Taroko.JPG
   - `Eternal Spring Shrine 長春祠 - panoramio.jpg` by lienyuan lee, CC BY 3.0, https://commons.wikimedia.org/wiki/File:Eternal_Spring_Shrine_%E9%95%B7%E6%98%A5%E7%A5%A0_-_panoramio.jpg
   - `Eternal Spring Shrine 長春祠 - panoramio (1).jpg` by AwOiSoAk KaOsIoWa, CC BY-SA 3.0, https://commons.wikimedia.org/wiki/File:Eternal_Spring_Shrine_%E9%95%B7%E6%98%A5%E7%A5%A0_-_panoramio_%281%29.jpg
   - `Eternal Spring Shrine 長春祠 - panoramio (2).jpg` by AwOiSoAk KaOsIoWa, CC BY-SA 3.0, https://commons.wikimedia.org/wiki/File:Eternal_Spring_Shrine_%E9%95%B7%E6%98%A5%E7%A5%A0_-_panoramio_%282%29.jpg
   - `Eternal Spring Shrine 長春祠 - panoramio (3).jpg` by AwOiSoAk KaOsIoWa, CC BY-SA 3.0, https://commons.wikimedia.org/wiki/File:Eternal_Spring_Shrine_%E9%95%B7%E6%98%A5%E7%A5%A0_-_panoramio_%283%29.jpg
   - `Eternal Spring Shrine 長春祠 - panoramio (4).jpg` by AwOiSoAk KaOsIoWa, CC BY-SA 3.0, https://commons.wikimedia.org/wiki/File:Eternal_Spring_Shrine_%E9%95%B7%E6%98%A5%E7%A5%A0_-_panoramio_%284%29.jpg
   - `Eternal Spring Shrine 長春祠 - panoramio (5).jpg` by AwOiSoAk KaOsIoWa, CC BY-SA 3.0, https://commons.wikimedia.org/wiki/File:Eternal_Spring_Shrine_%E9%95%B7%E6%98%A5%E7%A5%A0_-_panoramio_%285%29.jpg
   - `Stele at Changchun Shrine in Taroko Park.jpg` by Dquai, CC BY-SA 4.0, https://commons.wikimedia.org/wiki/File:Stele_at_Changchun_Shrine_in_Taroko_Park.jpg
   - `Taiwan Taroko-Schlucht Eternal Spring Shrine 01.jpg` by Zairon, CC BY-SA 4.0, https://commons.wikimedia.org/wiki/File:Taiwan_Taroko-Schlucht_Eternal_Spring_Shrine_01.jpg
   - `Taiwan Taroko-Schlucht Eternal Spring Shrine 02.jpg` by Zairon, CC BY-SA 4.0, https://commons.wikimedia.org/wiki/File:Taiwan_Taroko-Schlucht_Eternal_Spring_Shrine_02.jpg
   - `Taiwan Taroko-Schlucht Eternal Spring Shrine 03.jpg` by Zairon, CC BY-SA 4.0, https://commons.wikimedia.org/wiki/File:Taiwan_Taroko-Schlucht_Eternal_Spring_Shrine_03.jpg
   - `Taiwan Taroko-Schlucht Eternal Spring Shrine 04.jpg` by Zairon, CC BY-SA 4.0, https://commons.wikimedia.org/wiki/File:Taiwan_Taroko-Schlucht_Eternal_Spring_Shrine_04.jpg
   - `Taiwan Taroko-Schlucht Eternal Spring Shrine 05.jpg` by Zairon, CC BY-SA 4.0, https://commons.wikimedia.org/wiki/File:Taiwan_Taroko-Schlucht_Eternal_Spring_Shrine_05.jpg
   - `Taiwan Taroko-Schlucht Eternal Spring Shrine 07.jpg` by Zairon, CC BY-SA 4.0, https://commons.wikimedia.org/wiki/File:Taiwan_Taroko-Schlucht_Eternal_Spring_Shrine_07.jpg
   - `Taiwan Taroko-Schlucht Eternal Spring Shrine 08.jpg` by Zairon, CC BY-SA 4.0, https://commons.wikimedia.org/wiki/File:Taiwan_Taroko-Schlucht_Eternal_Spring_Shrine_08.jpg
   - `Taiwan Taroko-Schlucht Eternal Spring Shrine 09.jpg` by Zairon, CC BY-SA 4.0, https://commons.wikimedia.org/wiki/File:Taiwan_Taroko-Schlucht_Eternal_Spring_Shrine_09.jpg
   - `Taiwan Taroko-Schlucht Eternal Spring Shrine 11.jpg` by Zairon, CC BY-SA 4.0, https://commons.wikimedia.org/wiki/File:Taiwan_Taroko-Schlucht_Eternal_Spring_Shrine_11.jpg
   - `Taiwan Taroko-Schlucht Eternal Spring Shrine 12.jpg` by Zairon, CC BY-SA 4.0, https://commons.wikimedia.org/wiki/File:Taiwan_Taroko-Schlucht_Eternal_Spring_Shrine_12.jpg
   - `Taiwan Taroko-Schlucht Eternal Spring Shrine 13.jpg` by Zairon, CC BY-SA 4.0, https://commons.wikimedia.org/wiki/File:Taiwan_Taroko-Schlucht_Eternal_Spring_Shrine_13.jpg
   - `Taiwan Taroko-Schlucht Eternal Spring Shrine 14.jpg` by Zairon, CC BY-SA 4.0, https://commons.wikimedia.org/wiki/File:Taiwan_Taroko-Schlucht_Eternal_Spring_Shrine_14.jpg
   - `Taiwan Taroko-Schlucht Eternal Spring Shrine 15.jpg` by Zairon, CC BY-SA 4.0, https://commons.wikimedia.org/wiki/File:Taiwan_Taroko-Schlucht_Eternal_Spring_Shrine_15.jpg
   - `Taroko070219 12.JPG` by User: (WT-shared) ResTpeRoc at wts wikivoyage, CC BY 2.5, https://commons.wikimedia.org/wiki/File:Taroko070219_12.JPG
   - `Taroko National Park Changchun (Eternal Spring) Shrine＋WEI, WAN-CHEN＋1.jpg` by WEI, WAN-CHEN（魏琬臻）, CC BY-SA 4.0, https://commons.wikimedia.org/wiki/File:Taroko_National_Park_Changchun_%28Eternal_Spring%29_Shrine%EF%BC%8BWEI,_WAN-CHEN%EF%BC%8B1.jpg
   - `Taroko gorge temple p1100532.jpg` by David Monniaux, GFDL/CC BY-SA-3.0, https://commons.wikimedia.org/wiki/File:Taroko_gorge_temple_p1100532.jpg
   - `The Eternal Spring Shrine in Taroko.jpg` by Dquai, CC BY-SA 4.0, https://commons.wikimedia.org/wiki/File:The_Eternal_Spring_Shrine_in_Taroko.jpg
   - `Tourists at Changchun Shrine in Taroko Park.jpg` by Dquai, CC BY-SA 4.0, https://commons.wikimedia.org/wiki/File:Tourists_at_Changchun_Shrine_in_Taroko_Park.jpg
   - `Tourists at Changchun Shrine in Taroko Park 01.jpg` by Dquai, CC BY-SA 4.0, https://commons.wikimedia.org/wiki/File:Tourists_at_Changchun_Shrine_in_Taroko_Park_01.jpg
   - `View From Peak of Changchun Shrine in Taroko National Park (5453154351).jpg` by edwin.11, CC BY 2.0, https://commons.wikimedia.org/wiki/File:View_From_Peak_of_Changchun_Shrine_in_Taroko_National_Park_%285453154351%29.jpg
   - `View from Changchun Shrine in Taroko Park.jpg` by Dquai, CC BY-SA 4.0, https://commons.wikimedia.org/wiki/File:View_from_Changchun_Shrine_in_Taroko_Park.jpg
   - `View of building near Changchun Shrine in Taroko Park.jpg` by Dquai, CC BY-SA 4.0, https://commons.wikimedia.org/wiki/File:View_of_building_near_Changchun_Shrine_in_Taroko_Park.jpg
   - `長春祠.jpg` by Dennylin93, CC BY-SA-3.0, https://commons.wikimedia.org/wiki/File:%E9%95%B7%E6%98%A5%E7%A5%A0.jpg
   - `長春祠 Eternal Spring Shrine - panoramio.jpg` by lienyuan lee, CC BY 3.0, https://commons.wikimedia.org/wiki/File:%E9%95%B7%E6%98%A5%E7%A5%A0_Eternal_Spring_Shrine_-_panoramio.jpg
   - `長春祠 Eternal Spring Shrine - panoramio (1).jpg` by lienyuan lee, CC BY 3.0, https://commons.wikimedia.org/wiki/File:%E9%95%B7%E6%98%A5%E7%A5%A0_Eternal_Spring_Shrine_-_panoramio_%281%29.jpg
   - `长春祠 - Eternal Spring Shrine - 2012.02 - panoramio.jpg` by rheins, CC BY 3.0, https://commons.wikimedia.org/wiki/File:%E9%95%BF%E6%98%A5%E7%A5%A0_-_Eternal_Spring_Shrine_-_2012.02_-_panoramio.jpg
2. **Taroko Arch Gate (`n2288158544`) and the tunnel behind it (`w219675560`)**
   - `Approach to the Taroko Archway on Highway No.8.jpg` by Jiashiang, CC BY 2.0, https://commons.wikimedia.org/wiki/File:Approach_to_the_Taroko_Archway_on_Highway_No.8.jpg
   - `At the Taroko Archway.jpg` by Dquai, CC BY-SA 4.0, https://commons.wikimedia.org/wiki/File:At_the_Taroko_Archway.jpg
   - `Entrance to Taroko National Park,taken by Evian Tsai.jpg` by Evian Tsai, CC BY-SA 2.0, https://commons.wikimedia.org/wiki/File:Entrance_to_Taroko_National_Park,taken_by_Evian_Tsai.jpg
   - `Entrance to Taroko National Park,taken by pondhawk.jpg` by pondhawk, CC BY 2.0, https://commons.wikimedia.org/wiki/File:Entrance_to_Taroko_National_Park,taken_by_pondhawk.jpg
   - `Entrance to Taroko National Park,taken by xmatt.jpg` by xmatt, CC BY 2.0, https://commons.wikimedia.org/wiki/File:Entrance_to_Taroko_National_Park,taken_by_xmatt.jpg
   - `Taroko Archway,taken by Evian Tsai.jpg` by Evian Tsai, CC BY-SA 2.0, https://commons.wikimedia.org/wiki/File:Taroko_Archway,taken_by_Evian_Tsai.jpg
   - `Taroko Archway,taken by Roller Coaster Philosophy.jpg` by Roller Coaster Philosophy, CC BY 2.0, https://commons.wikimedia.org/wiki/File:Taroko_Archway,taken_by_Roller_Coaster_Philosophy.jpg
   - `Taroko Archway,taken by Tomas Fano.jpg` by Tomas Fano, CC BY-SA 2.0, https://commons.wikimedia.org/wiki/File:Taroko_Archway,taken_by_Tomas_Fano.jpg
   - `Taroko Archway,taken by andy liang.jpg` by andy liang, CC BY-SA 2.0, https://commons.wikimedia.org/wiki/File:Taroko_Archway,taken_by_andy_liang.jpg
   - `Taroko Archway,taken by jiashiang.jpg` by jiashiang, CC BY 2.0, https://commons.wikimedia.org/wiki/File:Taroko_Archway,taken_by_jiashiang.jpg
   - `Taroko Archway on a sunny day in August.jpg` by 極地狐, CC BY 2.0, https://commons.wikimedia.org/wiki/File:Taroko_Archway_on_a_sunny_day_in_August.jpg
   - `Taroko National Park entrance.jpg` by Naplee12, GFDL/CC BY 3.0, https://commons.wikimedia.org/wiki/File:Taroko_National_Park_entrance.jpg
   - `View of the Taroko Archway 01.jpg` by Dquai, CC BY-SA 4.0, https://commons.wikimedia.org/wiki/File:View_of_the_Taroko_Archway_01.jpg
   - `View of the Taroko Archway 02.jpg` by Dquai, CC BY-SA 4.0, https://commons.wikimedia.org/wiki/File:View_of_the_Taroko_Archway_02.jpg
   - `太魯閣入口牌樓.jpg` by Lusonlee, CC BY-SA 4.0, https://commons.wikimedia.org/wiki/File:%E5%A4%AA%E9%AD%AF%E9%96%A3%E5%85%A5%E5%8F%A3%E7%89%8C%E6%A8%93.jpg
3. **Buluowan Suspension Bridge (`w871528637`)**
   - `山月吊橋.jpg` by Raceduck, CC BY-SA 4.0, https://commons.wikimedia.org/wiki/File:%E5%B1%B1%E6%9C%88%E5%90%8A%E6%A9%8B.jpg
   - `山月吊橋20200708.jpg` by Taroko National Park Administration (太魯閣國家公園管理處), Government Website Open Information Announcement (any use with credit), https://commons.wikimedia.org/wiki/File:%E5%B1%B1%E6%9C%88%E5%90%8A%E6%A9%8B20200708.jpg
   - `山月吊橋的南橋柱.jpg` by Taroko National Park Administration (太魯閣國家公園管理處), Government Website Open Information Announcement (any use with credit), https://commons.wikimedia.org/wiki/File:%E5%B1%B1%E6%9C%88%E5%90%8A%E6%A9%8B%E7%9A%84%E5%8D%97%E6%A9%8B%E6%9F%B1.jpg
   - `山月吊橋的橋塔與橋面.jpg` by Taroko National Park Administration (太魯閣國家公園管理處), Government Website Open Information Announcement (any use with credit), https://commons.wikimedia.org/wiki/File:%E5%B1%B1%E6%9C%88%E5%90%8A%E6%A9%8B%E7%9A%84%E6%A9%8B%E5%A1%94%E8%88%87%E6%A9%8B%E9%9D%A2.jpg
4. **Tianfeng Pagoda (`w371902909`)**
   - `Looking up at Tianfeng Pagoda in Tianxiang on 8 November 2015.jpg` by Gavin Anderson, CC BY-SA 2.0, https://commons.wikimedia.org/wiki/File:Looking_up_at_Tianfeng_Pagoda_in_Tianxiang_on_8_November_2015.jpg
   - `Tianfeng Pagoda in Tianxiang under cloudy sky on 23 June 2018.jpg` by JordanEightySeven, CC BY-SA 2.0, https://commons.wikimedia.org/wiki/File:Tianfeng_Pagoda_in_Tianxiang_under_cloudy_sky_on_23_June_2018.jpg
   - `View of the Tianfeng Pagoda and the statue of Guanyin from Pudu Bridge.jpg` by Dquai, CC BY-SA 4.0, https://commons.wikimedia.org/wiki/File:View_of_the_Tianfeng_Pagoda_and_the_statue_of_Guanyin_from_Pudu_Bridge.jpg
5. **Pudu Bridge (`w238956216`) and Zhihui Bridge (`w219675603`)**
   - `A breathtaking view of Tienhsiang. (10328890503).jpg` by Connie Ma from Chicago, United States of America, CC BY-SA 2.0, https://commons.wikimedia.org/wiki/File:A_breathtaking_view_of_Tienhsiang._%2810328890503%29.jpg
   - `A rocky valley in Tiansiang Taroko.jpg` by Dquai, CC BY-SA 4.0, https://commons.wikimedia.org/wiki/File:A_rocky_valley_in_Tiansiang_Taroko.jpg
   - `Hotel Grand Formosa, Tianxiang 天祥晶華酒店 - panoramio.jpg` by lienyuan lee, CC BY 3.0, https://commons.wikimedia.org/wiki/File:Hotel_Grand_Formosa,_Tianxiang_%E5%A4%A9%E7%A5%A5%E6%99%B6%E8%8F%AF%E9%85%92%E5%BA%97_-_panoramio.jpg
   - `Pagode Taroko National Park amk.jpg` by AngMoKio, CC BY-SA 3.0, https://commons.wikimedia.org/wiki/File:Pagode_Taroko_National_Park_amk.jpg
   - `Tianxiang from the pagoda (11066450866).jpg` by Alexander Synaptic from Taipei, Taiwan, CC BY-SA 2.0, https://commons.wikimedia.org/wiki/File:Tianxiang_from_the_pagoda_%2811066450866%29.jpg
   - `Tienhsiang in Taroko National Park (5450771577).jpg` by edwin.11, CC BY 2.0, https://commons.wikimedia.org/wiki/File:Tienhsiang_in_Taroko_National_Park_%285450771577%29.jpg
   - `Tienhsiang in Taroko National Park (5450775639).jpg` by edwin.11, CC BY 2.0, https://commons.wikimedia.org/wiki/File:Tienhsiang_in_Taroko_National_Park_%285450775639%29.jpg
   - `View From Hsiang-Te Temple in Taroko National Park (5450743247).jpg` by edwin.11, CC BY 2.0, https://commons.wikimedia.org/wiki/File:View_From_Hsiang-Te_Temple_in_Taroko_National_Park_%285450743247%29.jpg
   - `View at Tienhsiang Youth Activity Center.jpg` by Dquai, CC BY-SA 4.0, https://commons.wikimedia.org/wiki/File:View_at_Tienhsiang_Youth_Activity_Center.jpg
   - `天祥 Tianxiang - panoramio.jpg` by lienyuan lee, CC BY 3.0, https://commons.wikimedia.org/wiki/File:%E5%A4%A9%E7%A5%A5_Tianxiang_-_panoramio.jpg
