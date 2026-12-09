import {
  ConceptCard,
  CurriculumGoal,
  LkpdTask,
  QuizQuestion,
} from '../types/physics';

export const CAPAIAN_PEMBELAJARAN: CurriculumGoal[] = [
  {
    code: 'CP Fase F',
    title: 'Analisis Hukum Newton tentang Gerak',
    description:
      'Peserta didik mampu menerapkan konsep dan prinsip dinamika gerak lurus (Hukum I, II, dan III Newton) untuk menganalisis hubungan gaya, massa, dan percepatan pada berbagai sistem benda.',
  },
  {
    code: 'TP 11.1',
    title: 'Gaya Gesek Statis dan Kinetis',
    description:
      'Membedakan peran gaya gesek statis maksimum dalam mempertahankan keadaan diam dan gaya gesek kinetis dalam menghambat gerak benda pada lintasan horizontal.',
  },
  {
    code: 'TP 11.2',
    title: 'Penguraian Vektor pada Bidang Miring',
    description:
      'Menguraikan vektor gaya berat (w sin θ dan w cos θ), gaya normal, serta gaya gesek pada bidang miring untuk menentukan kondisi kesetimbangan dan percepatan gerak.',
  },
  {
    code: 'TP 11.3',
    title: 'Dinamika Benda Terhubung & Tegangan Tali',
    description:
      'Menganalisis sistem katrol (mesin Atwood dan katrol meja) untuk menentukan percepatan sistem dan besar gaya tegangan tali sebagai pasangan aksi-reaksi.',
  },
];

export const CONCEPT_CARDS: ConceptCard[] = [
  {
    id: 'newton-1',
    title: 'Hukum I Newton (Kelembaman)',
    lawTag: 'Kesetimbangan · ΣF = 0',
    formula: 'ΣF = 0  ⇒  v = konstan atau v = 0',
    summary:
      'Setiap benda mempertahankan keadaan diam atau bergerak lurus beraturan (GLB) selama resultan gaya yang bekerja padanya sama dengan nol.',
    keyInsight:
      'Di Laboratorium 3D, coba dorong balok di atas Es Licin hingga bergerak lalu atur gaya dorong F = 0 N atau seimbangkan dengan gaya gesek: balok mempertahankan kecepatannya.',
  },
  {
    id: 'newton-2',
    title: 'Hukum II Newton (Percepatan)',
    lawTag: 'Dinamika · ΣF = m · a',
    formula: 'a = ΣF / m',
    summary:
      'Percepatan benda berbanding lurus dengan resultan gaya yang bekerja dan berbanding terbalik dengan massa benda, dengan arah searah resultan gaya.',
    keyInsight:
      'Perhatikan jarak antar titik jejak (ticker-tape) di lintasan 3D: semakin besar percepatan a, semakin melebar jarak antar titik dalam selang waktu tetap 0,25 s.',
  },
  {
    id: 'friction',
    title: 'Gaya Gesek Statis & Kinetis',
    lawTag: 'Kontak Permukaan · fs vs fk',
    formula: 'fs,maks = μs · N   |   fk = μk · N',
    summary:
      'Gaya gesek statis menyesuaikan besar gaya luar hingga batas maksimumnya (μs·N). Setelah benda mulai meluncur, bekerja gaya gesek kinetis yang nilainya lebih kecil dan konstan.',
    keyInsight:
      'Naikkan gaya dorong perlahan pada permukaan Karet Kasar: benda tetap diam sampai F melampaui fs,maks, lalu percepatannya langsung melonjak saat beralih ke μk.',
  },
  {
    id: 'incline',
    title: 'Dinamika Bidang Miring',
    lawTag: 'Penguraian Vektor · θ',
    formula: 'wx = m·g·sin θ   |   N = wy = m·g·cos θ',
    summary:
      'Pada bidang miring bersudut θ, gaya berat diuraikan sejajar bidang (m·g·sin θ) dan tegak lurus bidang (m·g·cos θ). Benda mulai meluncur turun tanpa dorongan ketika tan θ > μs.',
    keyInsight:
      'Amati vektor W, W cos θ, W sin θ, dan N secara 3D dari sudut kamera Samping untuk melihat komponen proyeksi tegak lurusnya.',
  },
  {
    id: 'pulley',
    title: 'Sistem Katrol & Tegangan Tali',
    lawTag: 'Hukum III Newton · T',
    formula: 'Atwood: a = (m₂ − m₁)g / (m₁ + m₂)   |   T = 2m₁m₂g / (m₁ + m₂)',
    summary:
      'Pada benda yang terhubung tali melalui katrol licin tak bermassa, kedua benda memiliki percepatan dan kelajuan yang sama besar dengan tegangan tali T bekerja berlawanan arah pada masing-masing benda.',
    keyInsight:
      'Pada Mesin Atwood, saat m₂ > m₁ nilai tegangan tali T selalu berada di antara m₁·g dan m₂·g sehingga m₁ naik dan m₂ turun dengan percepatan identik.',
  },
];

export const LKPD_TASKS: LkpdTask[] = [
  {
    id: 'lkpd-1',
    moduleId: 'horizontal',
    title: 'LKPD 1: Menyelidiki Ambang Gesekan Statis & Hukum II Newton',
    objective:
      'Menentukan hubungan antara gaya dorong, massa benda, dan gaya gesek statis/kinetis pada bidang datar.',
    presetLabel: 'Terapkan Skenario Kayu (m = 4 kg, F = 18 N)',
    presetParams: {
      moduleId: 'horizontal',
      surfaceId: 'wood',
      muS: 0.35,
      muK: 0.22,
      mass1: 4.0,
      appliedForce: 18,
      gravity: 10.0,
    },
    steps: [
      'Klik tombol "Terapkan Skenario Kayu" untuk memuat balok bermassa 4 kg di atas permukaan Kayu Halus (μs = 0,35; μk = 0,22; g = 10 m/s²).',
      'Hitung secara teori gaya normal N dan gaya gesek statis maksimum fs,maks = μs · N.',
      'Turunkan gaya F menjadi 12 N lalu tekan Mulai: amati apakah balok bergerak. Kemudian naikkan F ke 18 N dan catat data percepatan ke Tabel Pengamatan.',
      'Ubah massa m menjadi 8 kg pada F tetap (18 N), lalu bandingkan grafik v-t yang terbentuk.',
    ],
    questions: [
      {
        id: 'lkpd1-q1',
        prompt: 'Berapakah gaya gesek statis maksimum untuk balok 4 kg di atas kayu (g = 10 m/s²), dan mengapa pada F = 12 N balok tetap diam?',
        hint: 'Gunakan fs,maks = μs · m · g = 0,35 × 4 × 10 = 14 N.',
      },
      {
        id: 'lkpd1-q2',
        prompt: 'Saat F = 18 N (m = 4 kg), berapakah gaya gesek kinetis fk dan percepatan a yang terukur pada simulasi?',
        hint: 'fk = 0,22 × 40 = 8,8 N; a = (18 − 8,8) / 4 = 2,30 m/s².',
      },
    ],
  },
  {
    id: 'lkpd-2',
    moduleId: 'incline',
    title: 'LKPD 2: Sudut Kritis & Penguraian Vektor Bidang Miring',
    objective:
      'Menemukan sudut kemiringan minimum agar benda mulai meluncur turun dan membuktikan pengaruh sudut terhadap percepatan.',
    presetLabel: 'Terapkan Skenario Bidang Miring (θ = 25°, Kayu)',
    presetParams: {
      moduleId: 'incline',
      surfaceId: 'wood',
      muS: 0.35,
      muK: 0.22,
      mass1: 3.0,
      inclineAngle: 25,
      appliedForce: 0,
      gravity: 9.8,
    },
    steps: [
      'Muat skenario Bidang Miring dan aktifkan seluruh vektor gaya (W, N, fg) pada panel kontrol.',
      'Mulai dari sudut θ = 15° (tan 15° ≈ 0,268 < μs = 0,35). Tekan Mulai dan perhatikan status kesetimbangan.',
      'Naikkan sudut θ bertahap hingga 20° dan 25°, amati kapan komponen m·g·sin θ mengalahkan fs,maks.',
      'Catat nilai a pada sudut 25°, 35°, dan 45° ke Tabel Pengamatan untuk membandingkan kurva v-t.',
    ],
    questions: [
      {
        id: 'lkpd2-q1',
        prompt: 'Mengapa gaya normal N semakin kecil saat sudut kemiringan θ diperbesar?',
        hint: 'Perhatikan bahwa N = m·g·cos θ; nilai cos θ menurun dari 1 menuju 0 saat θ membesar.',
      },
      {
        id: 'lkpd2-q2',
        prompt: 'Pada sudut berapa balok kayu (μs = 0,35) tepat mulai meluncur? Hubungkan dengan rumus tan θ = μs.',
        hint: 'θ_kritis = arctan(0,35) ≈ 19,3°.',
      },
    ],
  },
  {
    id: 'lkpd-3',
    moduleId: 'pulley',
    title: 'LKPD 3: Mesin Atwood & Katrol Meja (Tegangan Tali)',
    objective:
      'Menganalisis percepatan bersama dua benda terhubung tali dan membandingkan tegangan tali T dengan gaya berat beban.',
    presetLabel: 'Terapkan Skenario Mesin Atwood (m₁ = 2 kg, m₂ = 4 kg)',
    presetParams: {
      moduleId: 'pulley',
      pulleySubMode: 'atwood',
      mass1: 2.0,
      mass2: 4.0,
      muS: 0.2,
      muK: 0.15,
      gravity: 10.0,
    },
    steps: [
      'Muat skenario Mesin Atwood dengan m₁ = 2 kg dan m₂ = 4 kg (g = 10 m/s²).',
      'Jalankan simulasi dan amati vektor Tegangan Tali (T) yang bekerja ke atas pada kedua beban.',
      'Bandingkan nilai T dengan berat m₁·g (20 N) dan berat m₂·g (40 N).',
      'Ubah sub-mode ke "Katrol Meja" dan tambahkan gesekan permukaan untuk melihat bagaimana gaya gesek menurunkan percepatan sistem.',
    ],
    questions: [
      {
        id: 'lkpd3-q1',
        prompt: 'Pada Mesin Atwood (m₁ = 2 kg, m₂ = 4 kg, g = 10 m/s²), berapakah percepatan sistem dan tegangan tali T?',
        hint: 'a = (4 − 2)×10 / (4 + 2) = 3,33 m/s²; T = 2×(10 + 3,33) = 26,67 N.',
      },
      {
        id: 'lkpd3-q2',
        prompt: 'Mengapa tegangan tali T pada benda m₂ lebih kecil daripada beratnya sendiri (m₂·g)?',
        hint: 'Karena m₂ mengalami percepatan ke bawah (m₂·g − T = m₂·a ⇒ T = m₂(g − a)).',
      },
    ],
  },
];

export const QUIZ_QUESTIONS: QuizQuestion[] = [
  {
    id: 'q1',
    topic: 'Hukum I Newton',
    question:
      'Sebuah balok bermassa 5 kg berada di atas permukaan es yang dianggap licin sempurna. Jika balok sedang bergerak dengan kecepatan 4 m/s dan resultan gaya yang bekerja padanya menjadi nol, apa yang terjadi pada balok?',
    options: [
      'Balok segera berhenti karena tidak ada gaya dorong',
      'Balok terus bergerak lurus beraturan dengan kecepatan tetap 4 m/s',
      'Balok bergerak dengan percepatan konstan',
      'Balok berbalik arah karena gaya normal',
    ],
    correctIndex: 1,
    explanation:
      'Sesuai Hukum I Newton (ΣF = 0), benda yang sedang bergerak akan mempertahankan kecepatannya tetap konstan (GLB) selama tidak ada gaya luar yang mengubah keadaannya.',
    optionFeedback: [
      'Keliru: benda tidak membutuhkan gaya dorong terus-menerus untuk mempertahankan gerak pada permukaan licin; benda berhenti di dunia nyata karena ada gaya gesek.',
      '',
      'Keliru: percepatan hanya muncul jika ΣF ≠ 0. Karena resultan gaya sama dengan nol, percepatannya a = 0.',
      'Keliru: gaya normal bekerja tegak lurus ke atas mengimbangi gaya berat ke bawah, sehingga tidak mendorong benda berbalik arah.',
    ],
  },
  {
    id: 'q2',
    topic: 'Gaya Gesek Statis & Kinetis',
    question:
      'Balok bermassa 4 kg diam di atas lantai kasar dengan μs = 0,4 dan μk = 0,25 (g = 10 m/s²). Jika balok ditarik gaya mendatar F = 14 N, berapakah gaya gesek yang bekerja pada balok?',
    options: ['16 N', '14 N', '10 N', '0 N'],
    correctIndex: 1,
    explanation:
      'Hitung dulu fs,maks = μs·N = 0,4 × (4×10) = 16 N. Karena gaya tarik F = 14 N < 16 N, balok tetap diam. Pada kondisi diam, besar gaya gesek statis tepat mengimbangi gaya tarik, yaitu fs = 14 N.',
    optionFeedback: [
      'Keliru: 16 N adalah gaya gesek statis maksimum (fs,maks = μs·N), bukan gaya gesek yang bekerja saat F = 14 N. Jika fs = 16 N saat F = 14 N, balok justru akan terdorong mundur.',
      '',
      'Keliru: 10 N adalah nilai gaya gesek kinetis (fk = μk·N), yang baru bekerja setelah balok bergerak (F > 16 N).',
      'Keliru: karena lantai kasar dan ada gaya tarik 14 N, gaya gesek statis muncul sebesar 14 N untuk menahan balok tetap diam.',
    ],
  },
  {
    id: 'q3',
    topic: 'Hukum II Newton & Gaya Gesek',
    question:
      'Melanjutkan soal sebelumnya (m = 4 kg, μs = 0,4, μk = 0,25, g = 10 m/s²), jika gaya mendatar diperbesar menjadi F = 22 N, berapakah percepatan balok?',
    options: ['5,5 m/s²', '3,0 m/s²', '1,5 m/s²', '2,5 m/s²'],
    correctIndex: 1,
    explanation:
      'Karena F = 22 N > fs,maks (16 N), balok bergerak sehingga bekerja gaya gesek kinetis fk = μk·N = 0,25 × 40 = 10 N. Maka a = (F − fk)/m = (22 − 10)/4 = 3,0 m/s².',
    optionFeedback: [
      'Keliru: Anda membagi F/m = 22/4 = 5,5 m/s² tanpa mengurangi gaya gesek kinetis fk = 10 N terlebih dahulu.',
      '',
      'Keliru: Anda menggunakan fs,maks = 16 N sebagai pengurang ((22 − 16)/4 = 1,5 m/s²). Saat benda sudah bergerak, yang bekerja adalah gaya gesek kinetis fk = 10 N.',
      'Keliru: periksa kembali hasil pengurangan resultan gaya (22 − 10 = 12 N) lalu dibagi massa m = 4 kg.',
    ],
  },
  {
    id: 'q4',
    topic: 'Bidang Miring',
    question:
      'Sebuah benda bermassa 2 kg diletakkan di atas bidang miring licin dengan sudut kemiringan 30° terhadap horizontal (g = 10 m/s²). Besar gaya normal yang dialami benda adalah...',
    options: ['10 N', '10√3 N', '20 N', '20√3 N'],
    correctIndex: 1,
    explanation:
      'Pada bidang miring tanpa gaya luar tegak lurus bidang, gaya normal N = m·g·cos θ = 2 × 10 × cos 30° = 20 × (½√3) = 10√3 N (≈ 17,32 N).',
    optionFeedback: [
      'Keliru: 10 N adalah komponen gaya berat sejajar bidang miring (m·g·sin 30°), bukan gaya normal N yang tegak lurus bidang (m·g·cos 30°).',
      '',
      'Keliru: 20 N adalah gaya berat total benda (W = m·g) pada bidang datar. Di bidang miring, N = W·cos θ lebih kecil dari W.',
      'Keliru: cos 30° = ½√3, bukan √3, sehingga 20 × ½√3 = 10√3 N.',
    ],
  },
  {
    id: 'q5',
    topic: 'Sudut Kritis Bidang Miring',
    question:
      'Sebuah peti diletakkan pada papan miring dengan koefisien gesek statis μs = 0,5. Papan dimiringkan perlahan. Peti tepat akan mulai meluncur turun ketika...',
    options: ['sin θ = 0,5', 'cos θ = 0,5', 'tan θ = 0,5', 'θ = 45°'],
    correctIndex: 2,
    explanation:
      'Tepat akan bergerak: m·g·sin θ = μs·m·g·cos θ. Dengan membagi kedua ruas oleh m·g·cos θ, diperoleh tan θ = μs = 0,5 (θ ≈ 26,6°).',
    optionFeedback: [
      'Keliru: gaya normal pada bidang miring bergantung pada cos θ, sehingga syarat m·g·sin θ = μs·m·g·cos θ menghasilkan sin θ / cos θ = tan θ = μs.',
      'Keliru: cos θ berhubungan dengan gaya normal N = m·g·cos θ, bukan syarat batas gerak meluncur.',
      '',
      'Keliru: sudut θ = 45° berlaku jika tan 45° = 1 (artinya μs = 1,0), bukan untuk μs = 0,5.',
    ],
  },
  {
    id: 'q6',
    topic: 'Mesin Atwood',
    question:
      'Dua beban m₁ = 3 kg dan m₂ = 5 kg dihubungkan dengan tali ringan melalui katrol licin tak bermassa (g = 10 m/s²). Percepatan sistem dan tegangan tali berturut-turut adalah...',
    options: [
      '2,5 m/s² dan 37,5 N',
      '2,0 m/s² dan 30,0 N',
      '2,5 m/s² dan 40,0 N',
      '4,0 m/s² dan 32,0 N',
    ],
    correctIndex: 0,
    explanation:
      'a = (m₂ − m₁)g / (m₁ + m₂) = (5 − 3)×10 / (3 + 5) = 20 / 8 = 2,5 m/s². Tegangan tali T = m₁(g + a) = 3×(10 + 2,5) = 37,5 N.',
    optionFeedback: [
      '',
      'Keliru: total massa sistem adalah m₁ + m₂ = 8 kg (bukan 10 kg), dan nilai T pada benda bergerak ke atas lebih besar dari berat m₁·g = 30 N.',
      'Keliru: percepatannya benar 2,5 m/s², namun 40 N adalah rata-rata berat tanpa memperhitungkan percepatan. Cek T = m₂(g − a) = 5×(10 − 2,5) = 37,5 N.',
      'Keliru: gaya penggerak netto adalah selisih berat (50 − 30 = 20 N) dibagi total massa 8 kg, sehingga a = 2,5 m/s².',
    ],
  },
  {
    id: 'q7',
    topic: 'Sistem Katrol Meja',
    question:
      'Balok m₁ = 3 kg berada di atas meja mendatar licin dan dihubungkan tali ke beban gantung m₂ = 2 kg melalui katrol tepi meja (g = 10 m/s²). Tegangan tali saat sistem bergerak adalah...',
    options: ['20 N', '12 N', '10 N', '8 N'],
    correctIndex: 1,
    explanation:
      'Karena meja licin, a = m₂·g / (m₁ + m₂) = 20 / 5 = 4 m/s². Tegangan tali T = m₁·a = 3 × 4 = 12 N (sama dengan m₂(g − a) = 2×(10 − 4) = 12 N).',
    optionFeedback: [
      'Keliru: 20 N adalah gaya berat beban gantung (m₂·g). Jika T = 20 N, beban gantung tidak akan turun (a = 0).',
      '',
      'Keliru: percepatan sistem adalah a = 20 / (3 + 2) = 4 m/s², sehingga tegangan tali T = m₁·a = 3 × 4 = 12 N.',
      'Keliru: pastikan Anda mengalikan percepatan 4 m/s² dengan massa balok di meja m₁ = 3 kg, bukan m₂ = 2 kg.',
    ],
  },
  {
    id: 'q8',
    topic: 'Hukum III Newton',
    question:
      'Manakah pasangan gaya berikut yang merupakan pasangan aksi-reaksi menurut Hukum III Newton pada balok yang diam di atas meja?',
    options: [
      'Gaya berat balok ke bawah dan gaya normal meja ke atas pada balok',
      'Gaya tekan balok ke bawah pada meja dan gaya normal meja ke atas pada balok',
      'Gaya gesek dan gaya dorong pada balok',
      'Gaya berat dan gaya gesek statis',
    ],
    correctIndex: 1,
    explanation:
      'Pasangan aksi-reaksi bekerja pada DUA benda berbeda dengan arah berlawanan dan jenis interaksi sama (gaya kontak tekan balok pada meja vs gaya normal meja pada balok). Berat dan normal bekerja pada benda yang sama (hanya keseimbangan Hukum I Newton).',
    optionFeedback: [
      'Keliru: gaya berat (tarikan Bumi pada balok) dan gaya normal (dorongan meja pada balok) sama-sama bekerja pada SATU benda yaitu balok, sehingga bukan aksi-reaksi.',
      '',
      'Keliru: gaya gesek dan gaya dorong bekerja pada benda yang sama dan berbeda sumber interaksi, bukan pasangan aksi-reaksi.',
      'Keliru: gaya berat berarah vertikal sedangkan gaya gesek berarah horizontal serta bekerja pada benda yang sama.',
    ],
  },
  {
    id: 'q9',
    topic: 'Percepatan Bidang Miring Kasar',
    question:
      'Balok meluncur turun pada bidang miring kasar dengan sudut kemiringan θ = 37° (sin 37° = 0,6; cos 37° = 0,8). Jika koefisien gesek kinetis μk = 0,25 dan g = 10 m/s², berapakah percepatan balok?',
    options: ['6,0 m/s²', '4,0 m/s²', '2,0 m/s²', '8,0 m/s²'],
    correctIndex: 1,
    explanation:
      'Gaya penggerak turun w sin θ = m·g·0,6 dan gaya gesek kinetis fk = μk·m·g·cos θ = 0,25·m·g·0,8 = 0,2·m·g. Sehingga a = g(sin θ − μk·cos θ) = 10(0,6 − 0,2) = 4,0 m/s².',
    optionFeedback: [
      'Keliru: 6,0 m/s² adalah percepatan pada bidang miring licin (g·sin 37°). Anda belum mengurangi percepatan akibat gaya gesek kinetis.',
      '',
      'Keliru: 2,0 m/s² muncul jika gaya gesek dihitung memakai sin θ atau g·μk·cos θ keliru. Cek fk/m = 0,25 × 10 × 0,8 = 2,0 m/s², lalu a = 6,0 − 2,0 = 4,0 m/s².',
      'Keliru: 8,0 m/s² adalah g·cos 37°, padahal komponen gaya sejajar bidang miring menggunakan sin 37°.',
    ],
  },
  {
    id: 'q10',
    topic: 'Grafik Percepatan, Gaya & Massa',
    question:
      'Pada lintasan datar licin, sebuah troli bermassa m didorong gaya konstan F sehingga menghasilkan percepatan a. Jika gaya dorong diperbesar menjadi 2F dan massa troli dikurangi menjadi ½m, maka percepatan barunya menjadi...',
    options: ['a (tetap)', '2a', '4a', '½a'],
    correctIndex: 2,
    explanation:
      'Dari Hukum II Newton a = F / m. Ketika F′ = 2F dan m′ = ½m, maka a′ = 2F / (½m) = 4(F / m) = 4a. Hal ini sesuai grafik a–F (berbanding lurus) dan a–m (berbanding terbalik).',
    optionFeedback: [
      'Keliru: percepatan hanya tetap jika gaya dan massa diubah dengan faktor pengali yang sama, bukan berlawanan.',
      'Keliru: faktor 2 hanya berasal dari penggandaan gaya (2F), Anda belum memperhitungkan massa yang berkurang setengah (pembagi ½m melipatgandakan a lagi sebesar 2×).',
      '',
      'Keliru: memperbesar gaya dan memperkecil massa justru membuat benda semakin mudah dipercepat, bukan melambat menjadi setengahnya.',
    ],
  },
];
