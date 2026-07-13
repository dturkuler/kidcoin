# Kidcoin Domain Glossary

## Core Concepts

### Task

Parent tarafından Child'a atanan iş. Her görevin:
- **Başlık**, **açıklama** (opsiyonel), **atanan Child** (MVP'de tek Child)
- **Ödüllü (paid)** — bakiye kazandırır. **Ödülsüz (unpaid)** — aile sorumluluğu, bakiye etkilemez
- **Ödül miktarı** — sadece paid görevlerde
- **Periyot tipi:** `once` (bir defalık), `daily`, `weekly`, `monthly`
- **Deadline:** periyot sonu. Günlük → aynı gün sonu, haftalık → Pazar gecesi, aylık → ay sonu
- **Gecikme (late):** deadline geçtiğinde ödül %50 düşer. Parent settings'ten oran değiştirilebilir.
- **Periyodik görevler:** her periyot yeni bir Task instance'ı. MVP'de Parent manuel oluşturur; otomatik tekrar sonra.
- **Atama:** MVP'de bir Task bir Child'a. Çoklu atama sonra.
- Durumlar: `pending` (bekliyor), `submitted` (kanıt sunuldu), `approved` (onaylandı), `rejected` (reddedildi)

### Balance (Sanal Bakiye)

- Child her onaylanan **paid** görevden ödül kazanır
- **Late-approved** paid görevlerde kesinti uygulanır
- Parent "paid out" işlemiyle bakiyeyi sıfırlar (ay sonu ödeme)
- Child bakiyeyi Reward Marketplace'te harcayabilir
- Bakiye hiçbir zaman negatif olmaz

### Reward Marketplace

Parent'ın tanımladığı, Child'ın bakiyeyle satın alabildiği ödüller.
- Her ödülün: başlık, emoji, maliyet (TL cinsinden), açıklama
- Child satın alır → `pending` → Parent onaylar/reddeder
- Onaylanınca bakiye düşer, Transaction(type=reward_spent) oluşur

### Gamification

Child'ı motive eden oyunlaştırma mekaniği:
- **Badge (rozet):** belirli başarımlarda verilen kalıcı ödül
- **Streak (çizgi):** art arda günlerde en az bir görev tamamlama
- **Level (seviye):** belirli sayıda badge toplayınca atlanır (MVP sonrası)
- Badge türleri: İlk Görev, 3'lü Çizgi, 10 Görev, Erken Kuş, Haftanın Şampiyonu

### Family Settings (MVP sonrası)

Parent tarafından yönetilen ayarlar:
- Gecikme kesinti oranı (varsayılan: %50)
- Periyot tipleri (aç/kapa)
- Ödül limitleri

## Actors

- **Parent** — aile yöneticisi. Görev oluşturur (paid/unpaid), onaylar/reddeder, bakiyeyi yönetir, çocuk ekler, ödül pazarını yönetir.
- **Child** — görevleri yerine getiren, fotoğraf kanıtı sunan, sanal bakiye biriktiren, ödül satın alan, badge toplayan.
- **Family** — bir Parent ve bir veya daha fazla Child'dan oluşan grup. Parent kaydolurken oluşur, Child davet koduyla katılır.
