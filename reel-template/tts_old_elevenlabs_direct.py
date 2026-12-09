import requests, json, base64
k=open('.key').read().strip()
segs=[
"Google listing रैंक नहीं हो रही? ये छह चीज़ें नब्बे प्रतिशत लोग भूल जाते हैं।",
"पहली, प्राइमरी कैटेगरी बिल्कुल सही चुनिए। ये सबसे बड़ा रैंकिंग फैक्टर है।",
"दूसरी, नाम, एड्रेस और फोन नंबर हर जगह एक जैसा रखिए। वेबसाइट, जस्टडायल और फेसबुक, सब पर।",
"तीसरी, रिव्यू। संख्या, रेटिंग, और हर रिव्यू का जवाब। रिव्यू में सर्विस के कीवर्ड आएं तो और अच्छा।",
"चौथी, सारी सर्विसेज़ और प्रोडक्ट्स प्रोफाइल में भरिए। अधूरी प्रोफाइल पर गूगल भरोसा नहीं करता।",
"पाँचवीं, हर हफ़्ते नई फोटो और गूगल पोस्ट डालिए। एक्टिव प्रोफाइल ऊपर आती है।",
"छठी, बिज़नेस टाइमिंग और वेबसाइट लिंक हमेशा अपडेट रखिए।",
"पूरी चेकलिस्ट चाहिए? कमेंट करो, लिस्टिंग।",
]
json.dump(segs,open('segs.json','w'),ensure_ascii=False)
for i,t in enumerate(segs):
    r=requests.post("https://api.elevenlabs.io/v1/text-to-speech/JBFqnCBsd6RMkjVDRZzb/with-timestamps?output_format=mp3_44100_128",
      headers={"xi-api-key":k},json={"text":t,"model_id":"eleven_multilingual_v2","voice_settings":{"stability":0.5,"similarity_boost":0.75,"style":0.3,"speed":1.05}},timeout=90)
    r.raise_for_status(); d=r.json()
    open(f'audio/s{i}.mp3','wb').write(base64.b64decode(d['audio_base64']))
    json.dump(d['alignment'],open(f'audio/s{i}.json','w'),ensure_ascii=False)
    print(i,'ok')
