import json
import re

with open('src/services/seedData.ts', 'r', encoding='utf-8') as f:
    text = f.read()

# Match each object in INITIAL_WORDS
raw_objs = re.findall(r'(\{\s*"id":\s*"[^"]+",[\s\S]*?\n\s*\})', text)
print(f'Extracted {len(raw_objs)} objects')

words_dict = {}
for obj_str in raw_objs:
    try:
        w_obj = json.loads(obj_str)
        word_name = w_obj.get('word')
        if word_name and word_name not in words_dict:
            words_dict[word_name] = w_obj
    except Exception as e:
        pass

user_words = [
    'Hârikulâde', 'Fevkalâde', 'Mübalağa', 'Mütemadiyen', 'İhtimam', 'Velhasıl', 'Muvaffak', 'Gayriihtiyari',
    'Müzayede', 'Zira', 'Akl-ı selim', 'Müteakip', 'Nafile', 'Şifahen', 'Bilmukabele', 'Alengirli',
    'Velev ki', 'İstidal', 'Keşmekeş', 'Müstakbel', 'Gıpta etmek', 'İstişare', 'Elzem', 'Bifiil',
    'Gıyabında', 'Amiyane tabir', 'Tabir', 'Alelade', 'Beyhude', 'Cefa', 'Cevval', 'Cüret',
    'Çehre', 'Çetrefilli', 'Destur', 'Dimağ', 'Evvel', 'Emsal', 'Feragat etmek', 'Hakir',
    'Hasbihal', 'Islah', 'İcabet', 'Keza', 'Kifayetsiz', 'Lakayıt', 'Latife', 'Öteberi',
    'Pervasız', 'Payidar', 'Riya', 'Rencide', 'Rehavet', 'Sıhhat', 'Serzeniş', 'Sebat',
    'Sevk', 'Teveccüh', 'Teşrif etmek', 'Ulvi', 'Usul', 'Üryan', 'Vefakâr', 'Vuslat',
    'Vukuat', 'Yegâne', 'Yaver', 'Zuhur etmek', 'Zayi', 'Zeval'
]

fikriyat_words = [
    'Çul Çürüten', 'Hissikablelvuku', 'Mahşer Midillisi', 'Tahayyül', 'Vaveyla', 'Hasbelkader',
    'Efsunkâr', 'Bizbiz', 'Pinhân', 'Berhudar', 'Mültefit', 'Ülübü', 'Müstesna', 'Teferruat',
    'Haybeye', 'Hissiselim', 'Babalanmak', 'Meyus', 'Hemhâl', 'Müteessir', 'Meşakkat',
    'Bambıl', 'Müşkülpesent', 'Cımgışmak', 'Yeknesak', 'Mübrem', 'Babayani', 'Vakur',
    'Hüdai-nabit', 'Girift'
]

missing_data = {
    'Berhudar': {
        'id': 'word-berhudar',
        'word': 'Berhudar',
        'letter': 'B',
        'matchType': 'starts',
        'meaning': 'Mutlu, mesut, muradına ermiş; hayır ve bereket bulmuş kimse. "Berhudar olasın" duasında yaşatılır.',
        'exampleSentence': 'İhtiyar dede, kendisine hürmetle su getiren torununa "Berhudar ol evladım!" diye hayır duada bulundu.',
        'region': 'Geleneksel Türk Terbiyesi & Halk Dili',
        'regionalUsage': 'Büyüklerin küçüklere hayır duası ederken söylediği, ömrün bereketli ve bahtiyar geçmesini dileyen kadim bir sözdür.',
        'culturalInfo': 'Farsça berhûrdâr (nasipdar olan, muradına eren, meyve toplayan) terkibinden dilimize girmiştir.',
        'wrongOptions': ['Bahtiyar', 'Bican', 'Biçare'],
        'timesAsked': 10,
        'timesCorrect': 8,
        'origin': 'Farsça • Sıfat',
        'wordType': 'Sıfat',
        'isSample': True
    },
    'Teferruat': {
        'id': 'word-teferruat',
        'word': 'Teferruat',
        'letter': 'T',
        'matchType': 'starts',
        'meaning': 'Bir işin, düşüncenin veya nesnenin ayrıntıları, teferruat kısmı; ana esasın dışında kalan tafsilat.',
        'exampleSentence': 'Mesele vatan savunması olduğunda geriye kalan her şey bizim nazarımızda teferruattır.',
        'region': 'Edebi & Felsefi Metinler',
        'regionalUsage': 'Konuşmalarda veya yazılarda asıl maksadın dışındaki ayrıntıları belirtmek için sıkça başvurulan bir ifadedir.',
        'culturalInfo': 'Arapça fer (dal, budak, ayrıntı) kökünden türeyen teferruat, ana gövdeden ayrılan teferruatlı kısımları imler.',
        'wrongOptions': ['Tahkikat', 'Tefekkür', 'Telif'],
        'timesAsked': 12,
        'timesCorrect': 10,
        'origin': 'Arapça • İsim',
        'wordType': 'İsim',
        'isSample': True
    },
    'Haybeye': {
        'id': 'word-haybeye',
        'word': 'Haybeye',
        'letter': 'H',
        'matchType': 'starts',
        'meaning': 'Boşu boşuna, boş yere, hiçbir karşılık ve yarar elde etmeksizin; beyhude yere harcanan emek.',
        'exampleSentence': 'Bütün gün sokaklarda haybeye dolaşıp hiçbir netice alamadan yorgun argın eve döndü.',
        'region': 'İstanbul Türkçesi & Halk Ağzı',
        'regionalUsage': 'Eski mahalle sohbetlerinde boşa harcanan vakti ve heba olan gayreti vurgulamak için kullanılır.',
        'culturalInfo': 'Arapça haybe (hüsran, boşa çıkma, hayal kırıklığı) kelimesinin Türkçe yönelme ekiyle kaynaşmış biçimidir.',
        'wrongOptions': ['Habersiz', 'Hafife', 'Hakkıyla'],
        'timesAsked': 9,
        'timesCorrect': 7,
        'origin': 'Arapça • Zarf',
        'wordType': 'Zarf',
        'isSample': True
    },
    'Hissiselim': {
        'id': 'word-hissiselim',
        'word': 'Hissiselim',
        'letter': 'H',
        'matchType': 'starts',
        'meaning': 'Sağduyu, selim his; aklın, vicdanın ve fıtratın rehberliğinde doğruyu sezebilme ve hükmedebilme kabiliyeti.',
        'exampleSentence': 'Toplumun hiss-i selimi en çetin buhran anlarında bile doğru istikameti tayin etmiştir.',
        'region': 'Ahlak & Düşünce Literatürü',
        'regionalUsage': 'Hüküm verirken hissiyatın taşkınlığına kapılmayan, dengeli ve selametli hisler için söylenir.',
        'culturalInfo': 'Arapça hiss (duygu, sezgi) ve selim (kusursuz, doğru, barışçıl) kelimelerinden kurulu bir terkibtir.',
        'wrongOptions': ['Hissikablelvuku', 'Hassasiyet', 'Hicran'],
        'timesAsked': 11,
        'timesCorrect': 8,
        'origin': 'Arapça • İsim',
        'wordType': 'İsim',
        'isSample': True
    },
    'Babalanmak': {
        'id': 'word-babalanmak',
        'word': 'Babalanmak',
        'letter': 'B',
        'matchType': 'starts',
        'meaning': 'Öfkelenmek, diklenmek, kabadayılık taslamak, sertleşip güç gösterisinde bulunmaya kalkmak.',
        'exampleSentence': 'Haksız olduğu aşikârken bir de karşısındakilere babalanması meclistekilerin tepkisini çekti.',
        'region': 'Halk Dili & Eski İstanbul Sohbetleri',
        'regionalUsage': 'Haksız yere parlayıp etrafa gözdağı vermeye çalışan kişiler hakkında kinayeli olarak söylenir.',
        'culturalInfo': 'Türkçede baba (reis, kabadayı) kökünden mecaz yoluyla hırçınlaşma ve diklenme anlamı kazanmıştır.',
        'wrongOptions': ['Bağdaşmak', 'Basbayağı', 'Barınmak'],
        'timesAsked': 8,
        'timesCorrect': 6,
        'origin': 'Türkçe • Fiil',
        'wordType': 'Fiil',
        'isSample': True
    },
    'Meyus': {
        'id': 'word-meyus',
        'word': 'Meyus',
        'letter': 'M',
        'matchType': 'starts',
        'meaning': 'Umutsuz, karamsar, hayal kırıklığına uğramış, içi keder ve ümitsizlikle dolmuş kimse.',
        'exampleSentence': 'Mektubu okuduktan sonra meyus bir tavırla pencerenin önüne geçti ve yağmuru seyretti.',
        'region': 'Edebi Romanlar & Divan Şiiri',
        'regionalUsage': 'Eski edebi nesirde ve hüznü anlatan şiirlerde yeise (ümitsizliğe) düşmüş kişiyi tarif için kullanılır.',
        'culturalInfo': 'Arapça yeis (ümitsizlik, karamsarlık) kökünden türemiş ism-i mef\'ûldür.',
        'wrongOptions': ['Mahzun', 'Meftun', 'Müşfik'],
        'timesAsked': 10,
        'timesCorrect': 7,
        'origin': 'Arapça • Sıfat',
        'wordType': 'Sıfat',
        'isSample': True
    },
    'Hemhâl': {
        'id': 'word-hemhal',
        'word': 'Hemhâl',
        'letter': 'H',
        'matchType': 'starts',
        'meaning': 'Aynı hâl ve durumu paylaşan, dert ortağı, birbiriyle ruhen kaynaşmış ve bütünleşmiş kimse.',
        'exampleSentence': 'Yıllar sonra bir araya gelen iki eski dost, geçmiş günlerin hatırasıyla saatlerce hemhâl oldular.',
        'region': 'Tasavvuf & Gönül Dili',
        'regionalUsage': 'Gönül dostluklarında derdi paylaşmayı ve başkasının acısını içinde hissetmeyi anlatır.',
        'culturalInfo': 'Farsça hem- (birliktelik, ortaklık) ön eki ile Arapça hâl (durum, vaziyet) kelimelerinden oluşur.',
        'wrongOptions': ['Hemfikir', 'Hemzemin', 'Hemcins'],
        'timesAsked': 11,
        'timesCorrect': 9,
        'origin': 'Farsça-Arapça • Sıfat',
        'wordType': 'Sıfat',
        'isSample': True
    }
}

for k, v in missing_data.items():
    words_dict[k] = v

final_words_list = []
seen = set()

# 1. User's 59 items (70 distinct words)
for w in user_words:
    if w in words_dict and w not in seen:
        final_words_list.append(words_dict[w])
        seen.add(w)
    elif w not in words_dict:
        print('Warning: user word missing:', w)

# 2. Fikriyat 30 words
for w in fikriyat_words:
    if w in words_dict and w not in seen:
        final_words_list.append(words_dict[w])
        seen.add(w)
    elif w not in words_dict:
        print('Warning: fikriyat word missing:', w)

print(f'Total final curated words: {len(final_words_list)}')

ts_content = "import { Word } from '../types';\n\nexport const INITIAL_WORDS: Word[] = " + json.dumps(final_words_list, indent=2, ensure_ascii=False) + ";\n"

with open('src/services/seedData.ts', 'w', encoding='utf-8') as f:
    f.write(ts_content)

print('seedData.ts successfully written with exact clean list!')
