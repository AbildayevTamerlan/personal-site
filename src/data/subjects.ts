// Source of truth: content/subjects.md (the owner's list, names exactly as in the KBTU student system).
// Unit test T-26 fails if any subject, code, name, status, group or order differs. Do not edit names by hand.
import type { MessageKey } from '../i18n/en'
import type { Lang } from '../i18n'

export const GROUPS = ['programming', 'systems', 'math', 'languages', 'humanities'] as const
export type Group = (typeof GROUPS)[number]

export const STATUSES = ['completed', 'inProgress', 'planned'] as const
export type Status = (typeof STATUSES)[number]

export interface Subject {
  group: Group
  code: string | null
  name: Record<Lang, string>
  status: Status
  descKey?: MessageKey
}

export const subjects: Subject[] = [
  { group: "programming", code: "CSCI1103", name: { en: "Programming Principles I", ru: "Принципы программирования I", kk: "Бағдарламалау принциптері I" }, status: "completed", descKey: "desc.CSCI1103" },
  { group: "programming", code: "CSCI1204", name: { en: "Programming Principles II", ru: "Принципы программирования II", kk: "Бағдарламалау принциптері II" }, status: "completed", descKey: "desc.CSCI1204" },
  { group: "programming", code: "CSCI2106", name: { en: "Object-Oriented Programming and Design", ru: "Объектно-ориентированное программирование и дизайн", kk: "Объектке негізделген бағдарламалау мен жобалау" }, status: "completed", descKey: "desc.CSCI2106" },
  { group: "programming", code: "CSCI2105", name: { en: "Algorithms and Data Structures", ru: "Алгоритмы и структуры данных", kk: "Алгоритмдер және деректер құрылымдары" }, status: "completed", descKey: "desc.CSCI2105" },
  { group: "programming", code: "CSCI2104", name: { en: "Databases", ru: "Базы данных", kk: "Деректер базасы" }, status: "completed", descKey: "desc.CSCI2104" },
  { group: "programming", code: "INFT2205", name: { en: "Web Development", ru: "Web Разработка", kk: "Web бағдарламалау" }, status: "completed", descKey: "desc.INFT2205" },
  { group: "programming", code: "CSCI2208", name: { en: "Software Engineering", ru: "Инструментальные средства разработки программного обеспечения", kk: "Бағдарламалық жабдықтаманы құру құралдары" }, status: "inProgress", descKey: "desc.CSCI2208" },
  { group: "programming", code: null, name: { en: "Backend Framework. Spring", ru: "Серверный фреймворк. Spring", kk: "Серверлік фреймворк. Spring" }, status: "planned" },
  { group: "programming", code: null, name: { en: "Go application development", ru: "Разработка приложений на языке Go", kk: "Go тілінде қосымшалар әзірлеу" }, status: "planned" },
  { group: "programming", code: null, name: { en: "Introduction to Open Source", ru: "Введение в Опен-Сорс", kk: "Ашық кодқа кіріспе" }, status: "planned" },
  { group: "systems", code: "INFT1101", name: { en: "Information and Communication Technologies", ru: "Информационно-коммуникационные технологии", kk: "Ақпараттық-коммуникациялық технологиялар" }, status: "completed" },
  { group: "systems", code: "CSCI3114", name: { en: "Operating Systems and System programming", ru: "Операционные системы и системное программирование", kk: "Операциялық жүйелер және жүйелік бағдарламалау" }, status: "completed", descKey: "desc.CSCI3114" },
  { group: "systems", code: "CSCI3115", name: { en: "Computer Architecture", ru: "Архитектура компьютерных систем", kk: "Компьютерлік жүйелердің архитектурасы" }, status: "inProgress", descKey: "desc.CSCI3115" },
  { group: "systems", code: "CSCI3237", name: { en: "Introduction to Machine learning", ru: "Введение в машинное обучение", kk: "Машинамен оқытуға кіріспе" }, status: "inProgress", descKey: "desc.CSCI3237" },
  { group: "systems", code: null, name: { en: "Machine Learning", ru: "Машинное обучение", kk: "Машина оқыту" }, status: "planned" },
  { group: "systems", code: null, name: { en: "IT infrastructure and Computer Networks", ru: "ИТ инфраструктура и Компьютерные сети", kk: "ИТ инфрақұрылым және Компьютерлік желілер" }, status: "planned" },
  { group: "math", code: "MAT1245", name: { en: "Calculus 1", ru: "Исчисление 1", kk: "Есептеу 1" }, status: "completed" },
  { group: "math", code: "MAT1246", name: { en: "Calculus 2", ru: "Исчисление 2", kk: "Есептеу 2" }, status: "completed" },
  { group: "math", code: "MATH1203", name: { en: "Linear Algebra for Engineers", ru: "Линейная алгебра для инженеров", kk: "Сызықты алгебра инженерлер үшін" }, status: "completed", descKey: "desc.MATH1203" },
  { group: "math", code: "CSCI1102", name: { en: "Discrete Structures", ru: "Дискретные структуры", kk: "Дискреттік құрылымдар" }, status: "completed", descKey: "desc.CSCI1102" },
  { group: "math", code: "STAT2201", name: { en: "Statistics", ru: "Статистика", kk: "Статистика" }, status: "completed", descKey: "desc.STAT2201" },
  { group: "math", code: "FUN1105", name: { en: "Physics I", ru: "Физика I", kk: "Физика I" }, status: "completed" },
  { group: "math", code: "MATH2111", name: { en: "Differential Equations", ru: "Дифференциальные уравнения", kk: "Дифференциалдық теңдеулер" }, status: "inProgress" },
  { group: "math", code: "CEEN2101", name: { en: "Foundations of Electrical Engineering I", ru: "Теоретические основы электротехники 1", kk: "Электротехниканың теориялық негіздері I" }, status: "inProgress" },
  { group: "math", code: null, name: { en: "Electronics and Digital Design", ru: "Электроника и Цифровой дизайн", kk: "Электроника және сандық жобалау" }, status: "planned" },
  { group: "languages", code: "LAN1196", name: { en: "Foreign language (English Pre-Intermediate (A2))", ru: "Иностранный язык (английский Базовый (A2))", kk: "Шет тілі (ағылшын Базалық (A2))" }, status: "completed" },
  { group: "languages", code: "LAN1176", name: { en: "Professional Kazakh Language (C2)", ru: "Профессиональный казахский язык (C2)", kk: "Кәсіби қазақ тілі (C2)" }, status: "completed" },
  { group: "languages", code: "LAN1119", name: { en: "Russian Language", ru: "Русский язык", kk: "Орыс тілі" }, status: "completed" },
  { group: "languages", code: "LAN1169", name: { en: "Turkish language", ru: "Турецкий язык", kk: "Түрік тілі" }, status: "completed" },
  { group: "humanities", code: "HUM1101", name: { en: "History of Kazakhstan", ru: "История Казахстана", kk: "Қазақстан тарихы" }, status: "completed" },
  { group: "humanities", code: "HUM1141", name: { en: "Module of socio-political knowledge (political science, sociology, cultural studies, psychology)", ru: "Модуль социально-политических знаний (политология, социология, культурология, психология)", kk: "Әлеуметтік-саяси білім модулі (саясаттану, әлеуметтану, мәдениеттану, психология)" }, status: "completed" },
  { group: "humanities", code: "HUM1102", name: { en: "Philosophy", ru: "Философия", kk: "Философия" }, status: "inProgress" },
  { group: "humanities", code: "PHE108", name: { en: "Physical education", ru: "Физическая культура", kk: "Дене шынықтыру" }, status: "completed" },
]
