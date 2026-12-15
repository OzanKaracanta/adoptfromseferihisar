// Her kayıt tek bir hayvanı temsil eder. Kalıcı yuva ve koruyucu aile durumları bağımsızdır.
// Listede ve profil bağlantılarında aynı id kullanılır. Örnek veriler yayına uygun değildir.
const listings = [
  {
    id: 'badem', species: 'dog', name: 'Badem', ageMonths: 3, sex: 'female',
    size: 'small', place: 'shelter', canVisit: true, needsSponsor: true, adopted: false, sample: true,
    position: '50% 53%',
    alt: {tr: 'Beyaz patili, açık kahverengi yavru köpek', en: 'A tan puppy with white paws'},
    story: {
      tr: 'Badem yeni birini gördüğünde önce başını yana eğip onu izliyor. Biraz zaman tanıyınca sakince yaklaşıp yanınıza oturuyor.',
      en: 'Badem tilts her head and watches when she meets someone new. Give her a little time and she’ll come over and sit beside you.'
    },
    home: {
      tr: 'Bir yavruya temel alışkanlıklar kazandırmak ve onunla her gün oyun oynamak için vakit ayırabilecek bir aile.',
      en: 'A family with time for daily play and the patience to help a puppy learn new routines.'
    },
    need: {tr: 'Yavru köpek maması', en: 'Puppy food'}
  },
  {
    id: 'tarcin', species: 'dog', name: 'Tarçın', ageMonths: 48, sex: 'male',
    size: 'medium', place: 'foster', canVisit: false, needsSponsor: false, adopted: false, sample: true,
    position: '50% 33%',
    alt: {tr: 'Burnu ve göğsü beyaz, kahverengi tüylü köpek', en: 'A brown dog with a white muzzle and chest'},
    story: {
      tr: 'Tarçın, yürüyüşlerde etrafı koklaya koklaya ilerlemeyi seviyor. Eve döndüğünde en sevdiği yer, koltuğun hemen yanı.',
      en: 'Tarçın likes to take his time sniffing around on walks. Back at home, his favourite spot is right beside the sofa.'
    },
    home: {
      tr: 'Düzenli yürüyüşlere çıkabileceği, sakin bir ev arıyor. Onunla tanışmayı gönüllülerimizle planlayabilirsiniz.',
      en: 'A quiet home with regular walks would suit him well. Our volunteers can help arrange an introduction.'
    }
  },
  {
    id: 'zeytin', species: 'dog', name: 'Zeytin', ageMonths: 4, sex: 'male',
    size: 'large', place: 'shelter', canVisit: true, needsSponsor: true, adopted: false, sample: true,
    position: '44% 12%',
    alt: {tr: 'Çenesini bir gönüllünün eline yaslamış koyu renkli yavru köpek', en: 'A dark puppy resting his chin on a volunteer’s hand'},
    story: {
      tr: 'Zeytin, çenesini avucunuza yaslayıp dinlenmeye bayılıyor. Uyandıktan sonra küçük bir topla oyuna hemen hazır.',
      en: 'Zeytin loves to rest his chin in your hand for a nap. When he wakes up, he’s ready to chase a little ball.'
    },
    home: {
      tr: 'Kısa oyunlarla enerjisini atabileceği, güvenle dinlenebileceği bir yuva.',
      en: 'A home with short play sessions and a safe, quiet spot to rest.'
    },
    need: {tr: 'Düzenli mama ve bakım desteği', en: 'Regular food and care'}
  },
  {
    id: 'pamuk', species: 'cat', name: 'Pamuk', ageMonths: 24, sex: 'female',
    size: 'medium', place: 'neighbourhood', canVisit: false, needsSponsor: true, adopted: false, sample: true,
    position: '50% 64%',
    alt: {tr: 'Bir gözü mavi, diğer gözü yeşil beyaz kedi', en: 'A white cat with one blue eye and one green eye'},
    story: {
      tr: 'Pamuk sabahları kapının önünde bizi karşılıyor. Biraz sohbet edince kuyruğunu kaldırıp bacaklarımıza sürtünüyor.',
      en: 'Pamuk greets us at the door each morning. Say hello and she’ll raise her tail and rub against your legs.'
    },
    home: {
      tr: 'Ev hayatına alışırken ona zaman tanıyacak, pencereleri güvenli bir yuva.',
      en: 'A home with secure windows and someone who will give her time to adjust to life indoors.'
    },
    need: {tr: 'Yetişkin kedi maması', en: 'Adult cat food'}
  },
  {
    id: 'mandalina', species: 'cat', name: 'Mandalina', ageMonths: 12, sex: 'male',
    size: 'small', place: 'foster', canVisit: false, needsSponsor: true, adopted: false, sample: true,
    position: '54% 45%',
    alt: {tr: 'Verandada uzanan beyaz patili sarman kedi', en: 'An orange tabby with white paws lying on a porch'},
    story: {
      tr: 'Mandalina, sabah güneşini nerede bulursa oraya uzanıyor. Evde biri odadan odaya geçince onun da peşine takılıyor.',
      en: 'Mandalina stretches out wherever he can find a patch of morning sun. He loves to follow people from room to room.'
    },
    home: {
      tr: 'Oyun ve ilgi için her gün vakit ayırabilecek bir aile.',
      en: 'A family that can make time for play and company every day.'
    },
    need: {tr: 'Kedi maması ve kum', en: 'Cat food and litter'}
  },
  {
    id: 'duman', species: 'cat', name: 'Duman', ageMonths: 36, sex: 'female',
    size: 'large', place: 'neighbourhood', canVisit: false, needsSponsor: false, adopted: false, sample: true,
    position: '50% 34%',
    alt: {tr: 'Çimenlerde yatan yeşil gözlü tekir kedi', en: 'A green-eyed tabby lying on the grass'},
    story: {
      tr: 'Duman kalabalığı biraz uzaktan izliyor. Ortalık sakinleşince yaklaşıp başını elimize dayıyor.',
      en: 'Duman watches the crowd from a little distance. Once things quieten down, she comes closer for a head rub.'
    },
    home: {
      tr: 'Yeni insanlarla kendi hızında tanışabileceği sakin bir ev.',
      en: 'A calm home where she can get to know people at her own pace.'
    }
  }
];

function ageGroup(months) {
  if (months < 12) return 'baby';
  if (months < 36) return 'young';
  if (months < 84) return 'adult';
  return 'senior';
}

function filterPets(type, options) {
  return listings.filter(pet => !pet.adopted &&
    (type === 'all' || pet.species === type) &&
    (!options.sex || options.sex === pet.sex) &&
    (!options.age || options.age === ageGroup(pet.ageMonths)) &&
    (!options.size || options.size === pet.size));
}

if (typeof module !== 'undefined') module.exports = {listings, filterPets, ageGroup};
