async function run() {

  const url = "https://www.fansale.es/events/offer-and-event-results/new/?page=&_=1760098161416";

  const headers = {
    "accept": "application/json, text/javascript, */*; q=0.01",
    "accept-encoding": "gzip, deflate, br, zstd",
    "accept-language": "es-ES,es;q=0.9,en;q=0.8,de;q=0.7,ca;q=0.6",
    "referer": "https://www.fansale.es/events/new",
    "sec-ch-ua": "\"Google Chrome\";v=\"141\", \"Not?A_Brand\";v=\"8\", \"Chromium\";v=\"141\"",
    "sec-ch-ua-mobile": "?0",
    "sec-ch-ua-platform": "\"Windows\"",
    "sec-fetch-dest": "empty",
    "sec-fetch-mode": "cors",
    "sec-fetch-site": "same-origin",
    "user-agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/141.0.0.0 Safari/537.36",
    "x-requested-with": "XMLHttpRequest",
    "cookie": "JSESSIONID=525957D00243DD95DAE229558EE350BE; AF=FES; fansale.LOCALE=es; BIGipServer~WEB~tickets.fansale.de=rd1o00000000000000000000ffff0ac010b0o80; __cmpiuid=4b7a5d39dbca12f215d016b6d5afc516; __cmpconsentx42784=CQZEePAQZEePAAfMQBESCAFgAAAAAAAAAAigBAABAAJAAABAACBAAAAAAAAEATIAYAHAAaABMAAA.YAAAAAAAAAA; __cmpcvcx42784=__s94_s1052_s40_s335_s23_c9953_c24287_s1_s26_s135_s905_s7_s3009_s2536_U__; __cmpcpcx42784=__1_2_3__; __cmpcvc=__s94_s1052_s40_s335_s23_c9953_c24287_s1_s26_s135_s905_s7_s3009_s2536_U__; __cmpcpc=__1_2_3__; __cmpiab=__128_10_52_69_76_28_25_; __cmpiabx42784=__128_10_52_69_76_28_25_; __cmpiabli=__52_76_28_; __cmpiablix42784=__52_76_28_; bm_mi=274D7FB53E212C2289FEAB76DAE76F43~YAAQvUAQAu3f1MWZAQAAeIXmzR3NZHLXsl4CMf6mYepCtQLxKuGQ8uttAdksXau3q/DbG4iMdIfjo4l/hkg34qxkB5rik7JQMzSbxJqGrjr+vLlQAAG6gReMhmrGAIqbq1d9l7woKNzpujREkw0SboUVuSZcs8gXXpPGmreKtHiVmnM0szd70kpcDLvVwuFbQzgBrGKtdEpvqa8jiE5M/qHwh3RP3mP/YuEuPFMjD5L0A1XeEcwCQQxMr+dyJ4CMo6hXYTzDPSjPKPZbkp4PpCBZgZshM0iynjnaAORNZAkEZFU2TP/GQ3ETewia5V3Bivl3KFfyfXjAi5IvFb2TSYi5XzM1I0iK6MWAgX7+VFfjPM+sQNbDjed3qQMM9NeGB5EE~1; userReferrer=SEA; bm_sv=5E11F70BFBCFBA3C7F7B897513753FD5~YAAQvUAQApXh1MWZAQAAErnmzR1X+Fehtm6OcJkT4OUN5vijhwli+mk/5sw4USfJofEuBuPylSBJvWh+hlQShGh4tEHBsyuLac4ymidY0lLLyTspcmOijJn3W2592uVy6n7hDcbUOyq9SL0G3GCHbJ5iRhCrTDJFfsJxZspO12kHmaZjEITr2jbdgHcdtGHwBvt5D4Ycfbe3bmj4kN5BXi6ihsTCsCk/hprmMiZMzBvS/uSmUBRNX2uQi2rkC8I4ww==~1; ak_bmsc=63011D925D36A2C25FEB923930E0D060~000000000000000000000000000000~YAAQvUAQAjXj1MWZAQAA+u/mzR1gVgbJH6PZD28aJOD6v0+hP07aSr2l8328dDjbEOCr7k2zovzTr4oXft4s5mFr5BjI3OCp+hiUek7fEZR/B3t0R3apPHJpJe4Q/cvPSB7aOiFZ/m0hyLu6eys2MLTH7kgXWKBU5ob3WieETR42GuZw3RscizJLrRD7RmJ2NtKOHa0LVtPFIDqXo/32uuA78Xi2u6PV8d7P2tK+hV0kdAwU957sksk+JZjox1rLyjW+I6MdQmgK5/orpcXGsfy+GzbE4BpomlbXPTtnQgSoSbl6AN1oxnvQEAD5J8hzNsTeQGpBXw18Tnn1qjSAdB3+vXU72ObjdppNaHYQ7lXB2Nh0qEFbdb5U7Gtg801LGlagg8CShEFehcU/JIwBXzHA8uR7K+xeQL/n92N5AvP791EkfxzRK+CuPOQk8RQpfT6Cps9PGeEHeQZuHrAeH5bAseMnhJH4Nokruw0SSRjc6uaj; sbsd_o=4441DC11C27395022A064E66FA6DB910197E28BA587A73906BC485AE4F6779C1~sFg/5YigxacsacjoNCRHL3FZ0+S2hfUMCSD43tSGuDCwp0OmMPoEYxZOG04LMLmDS9n83TTfrgx50IuAzKdlQxgz3Dnm23Vkkw/c+EHfE+ALVzS5ilGv3WG/zCVczGjBUgWUaR0jY3jAHA1BMTlXw6qCWmmganob1/EH7cA5cyvp0ZIx7PVwzuYmX6qVlhLKbXyk1hqkC3OPyi27bGg58G1/whNfu0hCWnD0vCoepVJY=; _abck=C0111003F74D81324805FA11AA2E2DF7~0~YAAQv4Q1VF1jdKCZAQAAi3IGzg7i/FNrfH9DO1txlTwgjbZwmjb/nevly9mUp/5Sc/FkiBHDsqQC0asQ82TYWUUrzIUfpDU3skyrMYvs0jLzNgds/qD+jkF3RScPIbn1d6vnkh6DlUEWVkzWGUzssWeowI8ZV+ppTrgQCrNDxDaXUmlcHIN6TP11Isub736rpHcU1NYxjZJ4U8F/Eb2+7P/LysxsItizT0qG9qaCmdqeENkMxMyz0lBgC1BiDmZircMEw+xAz6Ov/iY4TKrtJ7BqvB609LCZIbagV8tkME4+u+SwScLa7zl1pkNv19VZNBJ46Jn8Z4dGDuP+M7UJxMhiXuqhTcoA4ROXOyOR1Z0TvJzhwqPijxTwFl2IAw+6pvYSsszhKzN8wWoVYElIRgAKx/vgMJ2s+XhJEjClrNCXmGre73fi1lArxBN1/QXIOMxkAnjkBM/vpf+xvSlVMCsh9cUg7+uVk3uehaMLD2K+vNUBLKE6BbzF1kQTskvLH677WPH2WY0n/b9OdykBIziDukrLD4sC73mwuKRItCOnjUGpHjYgDbFNLid2f75mIzMN+xmdok7NNj3FRNV0t+qQeAU2/bMynsfhGmctvVLFK2FGXSnpI0gRkaQ9xGGKVjbG2zTkHBjRU7f7FoCyJnhCBtQsdRm8Dd1pPopEts/bcMyeYAuihpiwPYOS/MRTkhCe9bTgnIrOOhgnetvpIGLKt7O+80LEuQGN6W+MQ8b2qsW3Kn0TL1uQlroz6cOoGRK907h6NfeUzhQNhnB8XvCC60nntimDcFQMXB+ovAXX0y6J4luj8l1y1hgxqxy5u2Z5jHT8YUo=~-1~-1~-1~AAQAAAAE%2f%2f%2f%2f%2f8pPjUWwRSA+GcT1etvfveHxdnb3kg2IaXl5e%2ff9d%2fg6wHiWvAyaZzOKsY9elwkw+XCFltflSGucWZ%2fEaqZTBVMbeI8K+0Cl0P4tYI%2fMkUHTI+MBuu%2fEDJTs0nC41GLRn9D6sqg%3d~-1; bm_lso=4441DC11C27395022A064E66FA6DB910197E28BA587A73906BC485AE4F6779C1~sFg/5YigxacsacjoNCRHL3FZ0+S2hfUMCSD43tSGuDCwp0OmMPoEYxZOG04LMLmDS9n83TTfrgx50IuAzKdlQxgz3Dnm23Vkkw/c+EHfE+ALVzS5ilGv3WG/zCVczGjBUgWUaR0jY3jAHA1BMTlXw6qCWmmganob1/EH7cA5cyvp0ZIx7PVwzuYmX6qVlhLKbXyk1hqkC3OPyi27bGg58G1/whNfu0hCWnD0vCoepVJY=^1760098153962; access.FANSALE=1760098161318; sbsd=sNSLlK9mvTpKnaLrLLrAIL8ARwhFnGMjWVaFtEdSesQchNc8jZihuWFnr7KAkH5eGMS5++eLJC3c0EgIIkcchoHWj3st3eu1x3C5j84d0nc6b2B4tQNx6PVbwukINnlqgwthvJBCAmipuR5Bqdncr+Z5bKA3URm+pXzLwDiMu2dzHzPoXlZNuafpuTwVRYEBi2WCZTnGQottTa63XapqMeXHc0HWVUBEXbwpLyA5Wil+5vfIhrqE1bk1Ayn5ds78UtweNgDunO1YxwEl7MigX0T61cG4AhMzcGKgNjSNMCkaUy/1QYnwUd7pVMd/KEHMljPg0FKRpxLqiIwQ5ykmASlbdrW20Crc2r8imUnVHuma2ba0FL/2sgEDjs9o2kJpMuvA9gACqqj20UTnggEU8Rsuv85MPnUPMLa1HM6yftsw=; bm_sz=A9B54418799CABDEFBEF7994EFE941B1~YAAQv4Q1VPhkdKCZAQAA2JIGzh3rcw2CyXuPViESIMybqZSapNP5Ql6hdyX02lsjj1kpwIYhyB5ksR2ZbdNM2GIYW2dJtqc36wTJwDZ4nrmgj9CCzJ55OIFfsvARjmNuVGvKTGWfcaTe7tqOdlxEuBLUKSGzdzuRZnD+K5zqJEW+aLLHLcDPPsnY1CRSf8VMpD/8y/oRj8n9AVQ38dpanhDvsoYDS62txC7cTq9OuD1bC7CsqdQYI9W//Wg20x3vjnxgNXAqw+y3dQy63tK5YYaEDyPL1FyqvvsXabg+QvzTwFh2QRiixs2AMqqpNeXLi7M/lMEsnHF/071Rz90C/HXTD2ZDr0Z0Tmjcp6x0j1iGOw0dnvqunHe1X1QhF9LdYuN/HG7iqMLFm+eP0qjr/ME/c/78cO9eAPZl0lkgOdjN8yackvieQdQdwi++PMornjV0bqsn599iV7uJI2kBv87ix6wFg66GVBlccl7PMcNa8iJ4Kzptd5lNxOreHVpV2ko8nEF7nTP5QH78/kZRWxdg1dQ9~4404785~3359537"
  };

  (async () => {
    const res = await fetch(url, { method: "GET", headers });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = await res.json();
    console.log(data);
  })();
}

run();

