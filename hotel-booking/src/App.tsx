import React, { useState, useEffect } from 'react'; // useRef olib tashlandi
import { 
  Search, Users, Moon, Sun, X, Menu, 
  Plus, Trash2, Check, LogIn, LogOut, ChevronDown 
} from 'lucide-react'; 
import { motion, AnimatePresence } from 'framer-motion';

// --- TYPES ---
interface Review {
  id: number;
  user: string;
  rating: number;
  comment: string;
  date: string;
  passport?: string;
  phone?: string;
  email?: string;
  birthDate?: string;
}

interface User {
  username: string;
  role: 'admin' | 'guest';
  name: string;
  email?: string;
  phone?: string;
  passport?: string;
  birthDate?: string;
}

interface Room {
  id: number;
  title: string;
  type: 'standard' | 'luxe' | 'family';
  description: string;
  price: number;
  image: string;
  capacity: number;
  location: string;
  reviews: Review[];
}

interface News {
  id: number;
  title: string;
  date: string;
  excerpt: string;
  image: string;
}

interface Booking {
  id: number;
  roomId: number;
  guestName: string;
  checkIn: string;
  checkOut: string;
  status: 'pending' | 'confirmed' | 'cancelled' | 'archived'; // 'archived' qo'shildi
  // YANGI MA'LUMOTLAR:
  services?: string[]; // Qo'shimcha xizmatlar (Ovqat, Spa...)
  cameraId?: string;   // Kamera yozuvi ID si
  archivedDate?: string; // Qachon arxivga tushgan
}

// --- MOCK DATA ---

const mockNews: News[] = [
  {
    id: 1,
    title: "Открытие нового SPA-центра",
    date: "25 Октября, 2023",
    excerpt: "Мы рады сообщить об открытии нашего нового SPA-комплекса с сауной и джакузи для всех гостей.",
    image: "https://travelinsider.ru/wp-content/uploads/2019/10/RFH-Hotel-de-la-Ville-De-la-Ville-Spa-6249-JG-Jul-19-1500x1000.jpg"
  },
  {
    id: 2,
    title: "Новое сезонное меню в ресторане",
    date: "20 Октября, 2023",
    excerpt: "Наш шеф-повар подготовил эксклюзивное осеннее меню с использованием местных фермерских продуктов.",
    image: "https://images.unsplash.com/photo-1504674900247-0877df9cc836?auto=format&fit=crop&w=800&q=80"
  },
  {
    id: 3,
    title: "Скидки на бронирование в будние дни",
    date: "15 Октября, 2023",
    excerpt: "Бронируйте номера с понедельника по четверг и получайте скидку 15% на проживание.",
    image: "https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=800&q=80"
  }
];

// Xonalar o'sha-o'sha
const mockRooms: Room[] = [
  {
    id: 1,
    title: "Стандартный номер",
    type: 'standard',
    description: "Уютный номер с одной большой кроватью.",
    price: 3500,
    image: "https://hotel-attache.ru/wp-content/uploads/2021/11/dsc_0504.jpg",
    capacity: 2,
    location: "Корпус А, 2 этаж",
    reviews: [{ id: 1, user: "Ali", rating: 5, comment: "Juda toza!", date: "2023-10-01" }]
  },
  {
    id: 2,
    title: "Люкс с видом на море",
    type: 'luxe',
    description: "Просторный номер с балконом.",
    price: 7500,
    image: "https://movenpickresortcamranh.com/wp-content/uploads/2022/06/Movenpick-Resort-Cam-Ranh5.jpg",
    capacity: 3,
    location: "Корпус Б, VIP зона",
    reviews: []
  },
  {
    id: 3,
    title: "Семейный номер",
    type: 'family',
    description: "Большой номер для всей семьи.",
    price: 5200,
    image: "https://blog.ostrovok.ru/wp-content/uploads/2025/07/Frame-2087325717-7-1280x520.jpg",
    capacity: 5,
    location: "Корпус А, 1 этаж",
    reviews: []
  }
];

const mockBookings: Booking[] = [
  {
    id: 1,
    roomId: 1,
    guestName: "Иван Петров",
    checkIn: "2023-10-15",
    checkOut: "2023-10-18",
    status: 'confirmed',
    services: ['Завтрак в номер', 'Такси'],
    cameraId: 'REC-20231015-A2'
  },
  {
    id: 2,
    roomId: 2,
    guestName: "Анна Смирнова",
    checkIn: "2023-10-20",
    checkOut: "2023-10-25",
    status: 'pending',
    services: [],
    cameraId: 'REC-20231020-B5'
  }
];

// Components
// MANA SHU YANGI KOMPONENTNI QO'SHING
function AuthModal({ onClose, onLogin }: { onClose: () => void, onLogin: (user: User) => void }) {
  const [isLogin, setIsLogin] = useState(true);
  const [error, setError] = useState('');
  
  const [form, setForm] = useState({
    username: '',
    password: '',
    fullName: '',
    passport: '',
    phone: '',
    email: '',
    birthDate: ''
  });

  // 18 yosh chegarasini hisoblash
  const today = new Date();
  const minAgeDate = new Date(today.getFullYear() - 18, today.getMonth(), today.getDate());
  const maxDateStr = minAgeDate.toISOString().split('T')[0];

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    const url = isLogin 
      ? 'http://localhost:8888/hotel-api/login.php' 
      : 'http://localhost:8888/hotel-api/register.php';

    try {
      const response = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form)
      });
      
      const data = await response.json();
      
      if (data.success) {
        if (isLogin) {
          onLogin(data.user); // Login bo'lsa kiradi
        } else {
          alert(data.message); // Register bo'lsa xabar chiqadi
          setIsLogin(true); // Login oynasiga o'tadi
        }
      } else {
        setError(data.message || 'Ошибка');
      }
    } catch (err) {
      console.error(err);
      setError('Ошибка сервера. Проверьте MAMP.');
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-[100] flex items-center justify-center p-4">
      <div className="bg-white dark:bg-gray-800 p-6 rounded-xl w-full max-w-sm shadow-2xl relative max-h-[90vh] overflow-y-auto">
        <button onClick={onClose} className="absolute top-4 right-4"><X /></button>
        <h2 className="text-xl font-bold mb-4 dark:text-white">{isLogin ? 'Вход' : 'Регистрация'}</h2>
        {error && <p className="text-red-500 text-sm mb-2">{error}</p>}
        
        <form onSubmit={handleSubmit} className="space-y-3">
          <input name="username" type="text" placeholder="Логин" value={form.username} onChange={handleChange} className="w-full p-2 border rounded dark:bg-gray-700 dark:text-white" required />
          <input name="password" type="password" placeholder="Пароль" value={form.password} onChange={handleChange} className="w-full p-2 border rounded dark:bg-gray-700 dark:text-white" required />
          
          {!isLogin && (
            <>
              <input name="fullName" type="text" placeholder="ФИО (Полное имя)" value={form.fullName} onChange={handleChange} className="w-full p-2 border rounded dark:bg-gray-700 dark:text-white" required />
              
              <div className="text-xs text-gray-500 dark:text-gray-400">Дата рождения (18+)</div>
              <input name="birthDate" type="date" max={maxDateStr} value={form.birthDate} onChange={handleChange} className="w-full p-2 border rounded dark:bg-gray-700 dark:text-white" required />

              <input name="passport" type="text" placeholder="Серия паспорта (AA1234567)" value={form.passport} onChange={handleChange} className="w-full p-2 border rounded dark:bg-gray-700 dark:text-white" required />
              <input name="phone" type="tel" placeholder="Телефон (+998...)" value={form.phone} onChange={handleChange} className="w-full p-2 border rounded dark:bg-gray-700 dark:text-white" required />
              <input name="email" type="email" placeholder="Email" value={form.email} onChange={handleChange} className="w-full p-2 border rounded dark:bg-gray-700 dark:text-white" required />
            </>
          )}

          <button className="w-full py-2 bg-blue-600 text-white rounded hover:bg-blue-700 mt-2">
            {isLogin ? 'Войти' : 'Зарегистрироваться'}
          </button>
        </form>
        
        <button type="button" onClick={() => setIsLogin(!isLogin)} className="w-full mt-3 text-sm text-blue-500 hover:underline">
          {isLogin ? 'Создать аккаунт' : 'Уже есть аккаунт? Войти'}
        </button>
      </div>
    </div>
  );
}



function Header({ isDark, toggleDarkMode, user, onOpenAuth, onLogout, setView, view }: any) {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  
  // Bosh sahifaga o'tish va tepaga chiqish
  const handleGoHome = () => {
    setView('home');
    window.scrollTo({ top: 0, behavior: 'smooth' });
    setIsMenuOpen(false);
  };

  // "Номера" bo'limiga o'tish funksiyasi (YANGI)
  const handleGoToRooms = () => {
    // Agar bosh sahifada bo'lmasa, avval bosh sahifaga o'tamiz
    if (view !== 'home') {
      setView('home');
      // Sahifa yuklanishini kutib, keyin pastga tushamiz
      setTimeout(() => {
        const roomsSection = document.getElementById('rooms');
        if (roomsSection) roomsSection.scrollIntoView({ behavior: 'smooth' });
      }, 100);
    } else {
      // Agar allaqachon bosh sahifada bo'lsa, to'g'ridan-to'g'ri tushamiz
      const roomsSection = document.getElementById('rooms');
      if (roomsSection) roomsSection.scrollIntoView({ behavior: 'smooth' });
    }
    setIsMenuOpen(false);
  };
  
  return (
    <motion.header 
      className={`sticky top-0 z-50 transition-all duration-300 ${
        isDark ? 'bg-gray-900/90 backdrop-blur-lg border-b border-gray-800' : 'bg-white/90 backdrop-blur-lg shadow-sm'
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
        <div className="flex justify-between items-center">
          {/* Logo */}
          <div className="flex items-center cursor-pointer" onClick={handleGoHome}>
            <img 
              src="/logo.png" 
              alt="Aurora Stay" 
              className="h-12 w-12 rounded-full object-cover border border-gray-200 dark:border-gray-700" 
            />
          </div>

          <nav className="hidden md:flex space-x-6 items-center">
            <button onClick={handleGoHome} className={`font-medium ${isDark ? 'text-gray-300' : 'text-gray-700'} hover:text-blue-600 transition`}>
              Главная
            </button>
            
            {/* O'ZGARTIRILGAN TUGMA 👇 */}
            <button onClick={handleGoToRooms} className={`font-medium ${isDark ? 'text-gray-300' : 'text-gray-700'} hover:text-blue-600 transition`}>
              Номера
            </button>
            
            {user?.role === 'admin' && (
              <button onClick={() => setView('admin')} className="font-medium text-red-500 hover:text-red-600 transition">
                Админ-панель
              </button>
            )}

            <button onClick={toggleDarkMode} className={`p-2 rounded-full transition ${isDark ? 'bg-gray-800 text-yellow-300 hover:bg-gray-700' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'}`}>
              {isDark ? <Sun size={18} /> : <Moon size={18} />}
            </button>

            {user ? (
              <div className="flex items-center gap-3 border-l pl-4 dark:border-gray-700">
                <span className={`text-sm font-bold ${isDark ? 'text-white' : 'text-gray-900'}`}>{user.name}</span>
                <button onClick={onLogout} title="Выйти" className="hover:scale-110 transition"><LogOut size={18} className="text-red-500" /></button>
              </div>
            ) : (
              <button onClick={onOpenAuth} className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition shadow-md hover:shadow-lg">
                <LogIn size={16} /> Вход
              </button>
            )}
          </nav>
          
          <button className="md:hidden p-2" onClick={() => setIsMenuOpen(!isMenuOpen)}>
            {isMenuOpen ? <X size={18} className={isDark ? 'text-white' : ''} /> : <Menu size={18} className={isDark ? 'text-white' : ''} />}
          </button>
        </div>
      </div>
      
      {/* Mobil menyu */}
      <AnimatePresence>
        {isMenuOpen && (
          <motion.div 
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="md:hidden bg-white dark:bg-gray-900 border-b border-gray-200 dark:border-gray-800 overflow-hidden"
          >
            <div className="px-4 py-3 space-y-3 flex flex-col">
              <button onClick={handleGoHome} className="text-left py-2 text-sm font-medium dark:text-gray-300">Главная</button>
              <button onClick={handleGoToRooms} className="text-left py-2 text-sm font-medium dark:text-gray-300">Номера</button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.header>
  );
}

function HeroSection({ isDark }: { isDark: boolean }) {
  return (
    <section className="relative h-[70vh] overflow-hidden">
      <div 
        className="absolute inset-0 bg-cover bg-center" 
        style={{ 
          backgroundImage: 'url(https://www.zakon.kz/pbi/WEBP/2025-10-02/file-ee39542d-70f7-456c-854c-a7bbfca64be6/800x450.orig.webp)' 
        }}
      >
        <div className={`absolute inset-0 ${
          isDark ? 'bg-gradient-to-b from-gray-900/80 to-gray-900/40' : 'bg-gradient-to-b from-gray-900/60 to-transparent'
        }`} />
      </div>
      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-full flex items-center">
        <motion.div 
          initial={{ x: -50, opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          transition={{ duration: 0.8 }}
          className="max-w-2xl"
        >
          <h1 className="text-4xl md:text-6xl font-bold text-white mb-4 leading-tight">
            Отдыхайте в комфорте и роскоши
          </h1>
          <p className="text-xl text-gray-100 mb-9">
            Наш отель предлагает лучшие условия для вашего незабываемого отдыха
          </p>
          <a 
            href="#booking" 
            className="inline-block px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors"
          >
            Забронировать сейчас
          </a>
        </motion.div>
      </div>
    </section>
  );
}

function RoomCard({ room, isDark }: { room: Room, isDark: boolean }) {
  return (
    <motion.div 
      initial={{ y: 50, opacity: 0 }}
      whileInView={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.5 }}
      viewport={{ once: true }}
      className={`rounded-xl overflow-hidden ${
        isDark ? 'bg-gray-800 border border-gray-700' : 'bg-white shadow-lg'
      }`}
    >
      <div className="relative h-48 overflow-hidden">
        <img src={room.image} alt={room.title} className="w-full h-full object-cover transition-transform duration-500 hover:scale-110" />
        <div className="absolute top-3 right-3 bg-blue-600 text-white px-3 py-1 rounded-full text-sm font-semibold">
          {room.price} ₽/ночь
        </div>
      </div>
      <div className="p-5">
        <h3 className="text-xl font-bold mb-2">{room.title}</h3>
        <p className={`text-sm mb-4 ${
          isDark ? 'text-gray-400' : 'text-gray-600'
        }`}>{room.description}</p>
        <div className="flex justify-between items-center">
          <div className="flex items-center text-sm">
            <Users size={14} className="mr-1" /> До {room.capacity} чел.
          </div>
          <button className="px-4 py-2 bg-blue-100 hover:bg-blue-200 text-blue-800 rounded-lg transition-colors text-sm">
            Выбрать
          </button>
        </div>
      </div>
    </motion.div>
  );
}

function SearchForm({ isDark, onSearch }: { isDark: boolean, onSearch: (data: any) => void }) {
  const [checkIn, setCheckIn] = useState('');
  const [checkOut, setCheckOut] = useState('');
  const [guests, setGuests] = useState(1);
  
  // 1. Bugungi sana (O'tmishni yopish uchun)
  const today = new Date().toISOString().split('T')[0];

  // 2. Maksimal sana (2027-yil 31-dekabr)
  const maxDate = "2027-12-31";

  const handleCheckInChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newCheckIn = e.target.value;
    setCheckIn(newCheckIn);
    
    // Agar yangi kirish sanasi, tanlangan chiqish sanasidan keyin bo'lsa, chiqishni tozalaymiz
    if (checkOut && newCheckIn >= checkOut) {
      setCheckOut('');
    }
  };

  const handleClick = () => {
    if(!checkIn || !checkOut) return; // Sana tanlanmasa ishlamaydi
    onSearch({ checkIn, checkOut, guests });
  };
  
  return (
    <div className={`p-6 rounded-xl ${isDark ? 'bg-gray-800 border border-gray-700' : 'bg-white shadow-xl'}`}>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
        
        {/* KELISH SANASI */}
        <div className="relative">
          <label className="block text-sm font-medium mb-2 opacity-80">Дата заезда</label>
          <input 
            type="date" 
            value={checkIn} 
            min={today}    // Bugundan oldingi kun yo'q
            max={maxDate}  // 2027-yildan keyingi kun yo'q
            onChange={handleCheckInChange} 
            className={`w-full p-2 border rounded ${isDark ? 'bg-gray-700 text-white' : ''}`} 
          />
        </div>

        {/* KETISH SANASI */}
        <div className="relative">
          <label className="block text-sm font-medium mb-2 opacity-80">Дата выезда</label>
          <input 
            type="date" 
            value={checkOut} 
            // MIN: Agar kirish sanasi tanlangan bo'lsa, o'shandan keyingi kun bo'ladi
            min={checkIn ? new Date(new Date(checkIn).getTime() + 86400000).toISOString().split('T')[0] : today}
            max={maxDate}  // 2027-yildan keyingi kun yo'q
            disabled={!checkIn} // Kirish sanasini tanlamasdan, buni tanlay olmasin
            onChange={e => setCheckOut(e.target.value)} 
            className={`w-full p-2 border rounded ${isDark ? 'bg-gray-700 text-white' : ''} ${!checkIn ? 'opacity-50 cursor-not-allowed' : ''}`} 
          />
        </div>

        {/* MEHMONLAR */}
        <div>
          <label className="block text-sm font-medium mb-2 opacity-80">Гости</label>
          <select value={guests} onChange={e => setGuests(parseInt(e.target.value))} className={`w-full p-2 border rounded ${isDark ? 'bg-gray-700 text-white' : ''}`}>
            {[1,2,3,4,5].map(n => <option key={n} value={n}>{n} гость</option>)}
          </select>
        </div>
      </div>
      
      <button onClick={handleClick} className="w-full py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-bold flex justify-center items-center">
        <Search size={16} className="mr-2" /> Найти номера
      </button>
    </div>
  );
}

function RoomDetailsModal({ room, isDark, onClose, onBookClick }: { room: Room, isDark: boolean, onClose: () => void, onBookClick: () => void }) {
  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4" onClick={onClose}>
      <motion.div 
        initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} 
        className={`rounded-2xl overflow-hidden w-full max-w-2xl ${isDark ? 'bg-gray-800 text-white' : 'bg-white text-gray-900'} shadow-2xl`}
        onClick={e => e.stopPropagation()}
      >
        {/* Rasm */}
        <div className="relative h-64">
          <img src={room.image} className="w-full h-full object-cover" />
          <button onClick={onClose} className="absolute top-4 right-4 bg-black/50 p-2 rounded-full text-white hover:bg-black/70 transition"><X size={20} /></button>
          <div className="absolute bottom-4 left-4 bg-blue-600 text-white px-3 py-1 rounded-lg text-sm font-bold">
            {room.price} ₽ / ночь
          </div>
        </div>

        {/* Ma'lumotlar */}
        <div className="p-8">
          <div className="flex justify-between items-start mb-4">
            <h2 className="text-3xl font-bold">{room.title}</h2>
            <div className="flex items-center text-yellow-500 font-bold">
              ★ 5.0 <span className="text-gray-400 font-normal ml-1 text-sm">({room.reviews.length} отзывов)</span>
            </div>
          </div>

          <div className="flex gap-4 text-sm opacity-70 mb-6">
            <span className="flex items-center"><Users size={16} className="mr-1"/> до {room.capacity} человек</span>
            <span className="flex items-center">📍 {room.location}</span>
          </div>

          <p className="text-lg opacity-80 mb-8 leading-relaxed">
            {room.description} 
            <br/><br/>
            В номере есть все необходимое для комфортного проживания: кондиционер, Wi-Fi, мини-бар и панорамные окна с видом.
          </p>

          <div className="flex gap-4">
            <button onClick={onClose} className="px-6 py-3 border rounded-xl font-bold hover:bg-gray-100 dark:hover:bg-gray-700 transition">
              Назад
            </button>
            <button onClick={onBookClick} className="flex-1 py-3 bg-blue-600 text-white rounded-xl font-bold hover:bg-blue-700 transition shadow-lg hover:shadow-xl transform hover:-translate-y-1">
              Забронировать сейчас
            </button>
          </div>
        </div>
      </motion.div>
    </div>
  );
}

// user propini qabul qiladigan qilib o'zgartirdik
function BookingForm({ room, user, isDark, onClose }: { room: Room, user: User | null, isDark: boolean, onClose: () => void }) {
  
  // Agar user tizimga kirgan bo'lsa, ma'lumotlarni avtomatik olamiz
  const [formData, setFormData] = useState({
    name: user?.name || '', // Ism avtomatik qo'yiladi
    email: user?.email || '', // Email avtomatik (yangi user type da bo'lishi kerak)
    phone: user?.phone || '', // Telefon avtomatik
    passport: user?.passport || '', // Pasport avtomatik
    birthDate: user?.birthDate || '' // Tug'ilgan sana avtomatik
  });
  
  const todayStr = new Date().toISOString().split('T')[0];
  
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.birthDate) return alert("Введите дату рождения!");
    
    // Yoshni tekshirish (faqat agar yangi kiritilgan bo'lsa)
    const today = new Date(); 
    const birthDate = new Date(formData.birthDate);
    let age = today.getFullYear() - birthDate.getFullYear();
    const m = today.getMonth() - birthDate.getMonth();
    if (m < 0 || (m === 0 && today.getDate() < birthDate.getDate())) age--;
    
    if (age < 18) return alert("Извините, бронирование только с 18 лет.");
    
    alert(`Бронирование номера "${room.title}" подтверждено!`); 
    onClose();
  };
  
  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4" onClick={onClose}>
      <motion.div initial={{ scale: 0.9 }} animate={{ scale: 1 }} className={`rounded-xl p-6 w-full max-w-md max-h-[90vh] overflow-y-auto ${isDark ? 'bg-gray-800 border border-gray-700' : 'bg-white shadow-2xl'}`} onClick={e => e.stopPropagation()}>
        <div className="flex justify-between items-center mb-4">
          <h3 className="text-xl font-bold">Бронирование: {room.title}</h3>
          <button onClick={onClose}><X size={18} /></button>
        </div>
        
        {/* Agar user kirgan bo'lsa, xabar chiqaramiz */}
        {user && (
           <div className="mb-4 p-4 bg-blue-100 text-blue-900 dark:bg-blue-900 dark:text-white border border-blue-200 dark:border-blue-700 rounded-lg text-sm font-medium shadow-sm">
    ℹ️ Ваши данные заполнены автоматически. Пожалуйста, проверьте их.
    </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div><label className="block text-sm mb-1 opacity-70">ФИО</label><input type="text" value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} className={`w-full p-2 border rounded ${isDark ? 'bg-gray-700' : ''}`} required /></div>
          
          <div>
            <label className="block text-sm mb-1 opacity-70">Дата рождения (18+)</label>
            <input 
              type="date" max={todayStr} 
              value={formData.birthDate} 
              onChange={e => setFormData({...formData, birthDate: e.target.value})} 
              className={`w-full p-2 border rounded ${isDark ? 'bg-gray-700' : ''}`} 
              // Agar user kirgan bo'lsa va sanasi bo'lsa, o'zgartira olmasin (xavfsizlik uchun)
              readOnly={!!user?.birthDate} 
              style={user?.birthDate ? { opacity: 0.6, cursor: 'not-allowed' } : {}}
              required 
            />
          </div>

          <div><label className="block text-sm mb-1 opacity-70">Паспорт</label><input type="text" value={formData.passport} onChange={e => setFormData({...formData, passport: e.target.value})} className={`w-full p-2 border rounded ${isDark ? 'bg-gray-700' : ''}`} required /></div>
          <div><label className="block text-sm mb-1 opacity-70">Email</label><input type="email" value={formData.email} onChange={e => setFormData({...formData, email: e.target.value})} className={`w-full p-2 border rounded ${isDark ? 'bg-gray-700' : ''}`} required /></div>
          <div><label className="block text-sm mb-1 opacity-70">Телефон</label><input type="tel" value={formData.phone} onChange={e => setFormData({...formData, phone: e.target.value})} className={`w-full p-2 border rounded ${isDark ? 'bg-gray-700' : ''}`} required /></div>
          
          <button type="submit" className="w-full py-3 bg-blue-600 text-white rounded-lg font-bold hover:bg-blue-700 transition">
            {user ? 'Подтвердить бронирование' : 'Отправить заявку'}
          </button>
        </form>
      </motion.div>
    </div>
  );
}

// KATALOG OYNASI (FILTR, OTZIVLAR BILAN)
function CatalogView({ rooms, user, searchParams, onBook, onBack, isDark }: any) {
  const [filterType, setFilterType] = useState<'all' | 'standard' | 'luxe' | 'family'>('all');
  const [selectedRoomId, setSelectedRoomId] = useState<number | null>(null); // Otzivlarni ko'rish uchun
  const [newReview, setNewReview] = useState('');

  // 1. Filtrlash mantiqi (Odam soni va Turi bo'yicha)
  const filteredRooms = rooms.filter((r: Room) => {
    const capacityMatch = r.capacity >= searchParams.guests;
    const typeMatch = filterType === 'all' || r.type === filterType;
    return capacityMatch && typeMatch;
  });

  const activeRoom = rooms.find((r: Room) => r.id === selectedRoomId);

  // Otziv qoldirish
  const handleAddReview = (e: React.FormEvent) => {
    e.preventDefault();
    if (activeRoom && newReview.trim()) {
      activeRoom.reviews.push({
        id: Date.now(),
        user: user.name,
        rating: 5,
        comment: newReview,
        date: new Date().toLocaleDateString()
      });
      setNewReview('');
      alert("Спасибо за отзыв!");
    }
  };

  return (
    <div className={`min-h-screen pt-8 pb-12 px-4 ${isDark ? 'bg-gray-900' : 'bg-gray-50'}`}>
      <div className="max-w-7xl mx-auto">
        {/* Tepa qism: Orqaga qaytish va Sarlavha */}
        <div className="flex items-center mb-8">
          <button onClick={onBack} className="flex items-center text-blue-600 font-medium hover:underline">
            <ChevronDown className="rotate-90 mr-1" /> Назад к поиску
          </button>
          <h2 className={`text-3xl font-bold ml-6 flex-1 ${isDark ? 'text-white' : 'text-gray-800'}`}>
            Доступные номера ({searchParams.checkIn} — {searchParams.checkOut})
          </h2>
        </div>

        <div className="grid lg:grid-cols-4 gap-8">
          {/* Chap tomon: FILTRLAR */}
          <div className="lg:col-span-1">
            <div className={`p-6 rounded-xl sticky top-24 ${isDark ? 'bg-gray-800 border border-gray-700' : 'bg-white shadow-lg'}`}>
              <h3 className="text-xl font-bold mb-4 flex items-center"><Search size={18} className="mr-2"/> Фильтры</h3>
              
              <div className="mb-6">
                <label className="block text-sm font-medium mb-2 opacity-70">Статус номера (Класс)</label>
                <div className="space-y-2">
                  <label className="flex items-center space-x-2 cursor-pointer">
                    <input type="radio" name="type" checked={filterType === 'all'} onChange={() => setFilterType('all')} />
                    <span>Все</span>
                  </label>
                  <label className="flex items-center space-x-2 cursor-pointer">
                    <input type="radio" name="type" checked={filterType === 'standard'} onChange={() => setFilterType('standard')} />
                    <span>Стандарт (от 3000₽)</span>
                  </label>
                  <label className="flex items-center space-x-2 cursor-pointer">
                    <input type="radio" name="type" checked={filterType === 'family'} onChange={() => setFilterType('family')} />
                    <span>Семейный (от 5000₽)</span>
                  </label>
                  <label className="flex items-center space-x-2 cursor-pointer">
                    <input type="radio" name="type" checked={filterType === 'luxe'} onChange={() => setFilterType('luxe')} />
                    <span>Люкс (от 7000₽)</span>
                  </label>
                </div>
              </div>
              <div className="p-3 bg-blue-50 dark:bg-blue-900/30 rounded text-sm text-blue-700 dark:text-blue-300">
                Найдено номеров: <strong>{filteredRooms.length}</strong>
              </div>
            </div>
          </div>

          {/* O'ng tomon: RO'YXAT VA YANGILIKLAR */}
          <div className="lg:col-span-3 grid gap-6">
            {/* 1. Xonalar kartochkalari */}
            {filteredRooms.map((room: Room) => (
              <motion.div key={room.id} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className={`rounded-xl overflow-hidden flex flex-col md:flex-row ${isDark ? 'bg-gray-800 border border-gray-700 text-white' : 'bg-white shadow-md'}`}>
                <div className="md:w-1/3 h-48 md:h-auto relative">
                  <img src={room.image} className="w-full h-full object-cover" alt={room.title} />
                  <div className="absolute top-2 left-2 bg-green-500 text-white px-2 py-1 rounded text-xs font-bold shadow-sm">Свободен</div>
                </div>
                <div className="p-6 flex-1 flex flex-col justify-between">
                  <div>
                    <div className="flex justify-between items-start">
                      <div>
                        <h3 className="text-xl font-bold">{room.title}</h3>
                        <p className="text-sm opacity-60 flex items-center mt-1">📍 {room.location}</p>
                      </div>
                      <div className="text-right">
                        <div className="text-2xl font-bold text-blue-600">{room.price} ₽</div>
                        <div className="text-xs opacity-60">за ночь</div>
                      </div>
                    </div>
                    <p className="mt-3 opacity-80 text-sm leading-relaxed">{room.description}</p>
                    <div className="mt-2 flex items-center text-sm font-medium text-yellow-500">
                      ★ {room.reviews.length > 0 ? 5.0 : 'Нет отзывов'} 
                      <span className="text-gray-400 ml-1 font-normal">({room.reviews.length} отзывов)</span>
                    </div>
                  </div>

                  <div className="mt-6 flex gap-3">
                    <button onClick={() => onBook(room)} className="flex-1 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 font-medium transition shadow-md">
                      Забронировать
                    </button>
                    <button onClick={() => setSelectedRoomId(selectedRoomId === room.id ? null : room.id)} className={`px-4 py-2 border rounded-lg font-medium transition ${selectedRoomId === room.id ? 'bg-gray-200 dark:bg-gray-700' : 'hover:bg-gray-100 dark:hover:bg-gray-700'}`}>
                      {selectedRoomId === room.id ? 'Скрыть отзывы' : 'Отзывы'}
                    </button>
                  </div>

                  {/* OTZIVLAR QISMI */}
                  <AnimatePresence>
                    {selectedRoomId === room.id && (
                      <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="overflow-hidden mt-4 pt-4 border-t dark:border-gray-700">
                        <h4 className="font-bold mb-3 text-sm">Отзывы гостей:</h4>
                        {room.reviews.length === 0 ? <p className="text-sm opacity-60 italic text-xs">Пока нет отзывов.</p> : (
                          <div className="space-y-3 mb-4">
                            {room.reviews.map(rev => (
                              <div key={rev.id} className="bg-gray-50 dark:bg-gray-700/50 p-3 rounded">
                                <div className="flex justify-between text-[10px] opacity-60 mb-1 font-bold">
                                  <span>{rev.user}</span>
                                  <span>{rev.date}</span>
                                </div>
                                <p className="text-xs">{rev.comment}</p>
                              </div>
                            ))}
                          </div>
                        )}
                        {user ? (
                          <form onSubmit={handleAddReview} className="flex gap-2 mt-2">
                            <input 
                              type="text" 
                              value={newReview}
                              onChange={e => setNewReview(e.target.value)}
                              placeholder="Напишите отзыв..." 
                              className="flex-1 p-2 text-xs border rounded dark:bg-gray-900 dark:border-gray-600"
                            />
                            <button type="submit" className="px-3 py-2 bg-green-600 text-white text-xs rounded hover:bg-green-700">OK</button>
                          </form>
                        ) : (
                          <p className="text-[10px] text-red-500 mt-2">Войдите, чтобы оставить отзыв.</p>
                        )}
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              </motion.div>
            ))}

            {/* 2. Agar xona topilmasa */}
            {filteredRooms.length === 0 && (
              <div className="text-center py-10 opacity-60">Нет номеров с выбранными параметрами.</div>
            )}

            {/* 3. YANGI QO'SHILGAN YANGILIKLAR BO'LIMI 👇 */}
            <div className="mt-12">
               <h3 className={`text-2xl font-bold mb-6 ${isDark ? 'text-white' : 'text-gray-800'}`}>
                 События и новости отеля
               </h3>
               <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {mockNews.slice(0, 2).map(n => (
                     <div key={n.id} className={`p-4 rounded-xl border transition-all hover:shadow-md ${isDark ? 'bg-gray-800 border-gray-700' : 'bg-white shadow-sm'}`}>
                        <div className="text-[10px] text-blue-500 font-bold mb-1 uppercase tracking-wider">{n.date}</div>
                        <h4 className={`font-bold text-base mb-2 ${isDark ? 'text-white' : 'text-gray-900'}`}>{n.title}</h4>
                        <p className={`text-xs leading-relaxed ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>
                          {n.excerpt}
                        </p>
                        <button className="mt-3 text-xs text-blue-500 font-bold hover:underline">Подробнее →</button>
                     </div>
                  ))}
               </div>
            </div>
            {/* YANGILIKLAR BO'LIMI TUGADI 👆 */}

          </div>
        </div>
      </div>
    </div>
  );
}

function AdminPanel({ rooms, setRooms, bookings, setBookings, isDark }: any) {
  const [showAddRoom, setShowAddRoom] = useState(false);
  const [activeTab, setActiveTab] = useState<'rooms' | 'bookings' | 'archive'>('rooms');
  
  // 1. Yangi xona qo'shish funksiyasi
  const handleAddRoom = (newRoomData: any) => {
    const newRoom: Room = {
      id: Date.now(), // Unique ID
      title: newRoomData.title,
      type: newRoomData.type,
      description: newRoomData.description,
      price: parseInt(newRoomData.price),
      capacity: parseInt(newRoomData.capacity),
      image: newRoomData.image,
      location: "Новый корпус",
      reviews: []
    };
    setRooms([...rooms, newRoom]); // Ro'yxatni yangilash
  };

  // 2. Mijozni arxivga o'tkazish (O'chirish o'rniga)
  const handleArchiveBooking = (id: number) => {
    if(window.confirm("Переместить бронирование в архив? (Ma'lumotlar saqlanib qoladi)")) {
      const updatedBookings = bookings.map((b: Booking) => {
        if (b.id === id) {
          return { 
            ...b, 
            status: 'archived', 
            archivedDate: new Date().toLocaleDateString(),
            // Simulyatsiya: Arxivlanganda avtomatik xizmatlar tarixi yoziladi
            services: b.services?.length ? b.services : ['Ужин в ресторане', 'SPA-процедуры'],
            cameraId: `CAM-${Math.floor(Math.random() * 1000)}-SECURE`
          };
        }
        return b;
      });
      setBookings(updatedBookings);
    }
  };

  // 3. Xonani o'chirish
  const handleDeleteRoom = (id: number) => {
    if(window.confirm("Удалить этот номер?")) {
      setRooms(rooms.filter((r: Room) => r.id !== id));
    }
  };

  const activeBookings = bookings.filter((b: Booking) => b.status !== 'archived');
  const archivedBookings = bookings.filter((b: Booking) => b.status === 'archived');

  return (
    <div className={`p-6 rounded-xl mt-8 min-h-[80vh] ${isDark ? 'bg-gray-800 border border-gray-700' : 'bg-white shadow-lg'}`}>
  <div className="flex flex-col md:flex-row justify-between items-center mb-6 gap-4">
    <h2 className={`text-2xl font-bold ${isDark ? 'text-white' : 'text-gray-800'}`}>Панель администратора</h2>
    
    <div className="flex gap-2">
      {['rooms', 'bookings', 'archive'].map((tab) => (
        <button
          key={tab}
          onClick={() => setActiveTab(tab as any)}
          className={`px-4 py-2 rounded-lg font-medium transition-colors duration-200 capitalize
            ${activeTab === tab 
              ? 'bg-blue-600 text-white shadow-md' // Faol holat (hammaga bir xil)
              : isDark 
                ? 'bg-gray-700 text-gray-200 hover:bg-gray-600' // Tungi rejim (inaktiv)
                : 'bg-gray-100 text-gray-600 hover:bg-gray-200 border border-gray-200' // Kunduzgi rejim (inaktiv)
            }
          `}
        >
          {tab === 'rooms' ? 'Номера' : tab === 'bookings' ? 'Брони' : 'Архив'}
        </button>
      ))}
    </div>
  </div>

      {/* --- XONALAR TABI --- */}
      {activeTab === 'rooms' && (
        <div>
          <button onClick={() => setShowAddRoom(true)} className="flex items-center px-4 py-2 mb-4 bg-green-600 text-white rounded-lg hover:bg-green-700">
            <Plus size={16} className="mr-1" /> Добавить номер
          </button>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b dark:border-gray-700 text-left">
                  <th className="p-3">Фото</th>
                  <th className="p-3">Название</th>
                  <th className="p-3">Цена</th>
                  <th className="p-3">Действия</th>
                </tr>
              </thead>
              <tbody>
                {rooms.map((room: Room) => (
                  <tr key={room.id} className="border-b dark:border-gray-700">
                    <td className="p-3"><img src={room.image} className="w-12 h-12 object-cover rounded" /></td>
                    <td className="p-3 font-bold">{room.title}</td>
                    <td className="p-3 text-blue-500">{room.price} ₽</td>
                    <td className="p-3">
                      <button onClick={() => handleDeleteRoom(room.id)} className="text-red-500 hover:bg-red-100 p-2 rounded"><Trash2 size={18} /></button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* --- BRONLAR TABI --- */}
      {activeTab === 'bookings' && (
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b dark:border-gray-700 text-left">
                <th className="p-3">Гость</th>
                <th className="p-3">Номер</th>
                <th className="p-3">Даты</th>
                <th className="p-3">Статус</th>
                <th className="p-3 text-right">В архив</th>
              </tr>
            </thead>
            <tbody>
              {activeBookings.length === 0 && <tr><td colSpan={5} className="p-4 text-center opacity-50">Нет активных бронирований</td></tr>}
              {activeBookings.map((b: Booking) => (
                <tr key={b.id} className="border-b dark:border-gray-700">
                  <td className="p-3 font-bold">{b.guestName}</td>
                  <td className="p-3">{rooms.find((r: Room) => r.id === b.roomId)?.title}</td>
                  <td className="p-3">{b.checkIn} — {b.checkOut}</td>
                  <td className="p-3"><span className="bg-yellow-100 text-yellow-800 px-2 py-1 rounded text-xs">{b.status}</span></td>
                  <td className="p-3 text-right">
                    <button onClick={() => handleArchiveBooking(b.id)} title="В архив" className="bg-gray-100 dark:bg-gray-700 p-2 rounded hover:bg-red-100 text-red-500">
                      <Trash2 size={18} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* --- ARXIV TABI (YANGI) --- */}
      {activeTab === 'archive' && (
        <div>
          <div className="bg-yellow-50 dark:bg-yellow-900/20 p-4 rounded-lg mb-4 border border-yellow-200 dark:border-yellow-700">
            <h4 className="font-bold flex items-center gap-2 text-yellow-700 dark:text-yellow-500">
              ⚠ Архив безопасности
            </h4>
            <p className="text-sm opacity-80">
              Здесь хранятся данные о выехавших гостях, записи с камер видеонаблюдения и история услуг. 
              Срок хранения: <strong>6 месяцев</strong> (согласно протоколу безопасности).
            </p>
          </div>

          <div className="space-y-4">
            {archivedBookings.map((b: Booking) => (
              <div key={b.id} className="border dark:border-gray-700 rounded-lg p-4 bg-gray-50 dark:bg-gray-700/30">
                <div className="flex justify-between items-start mb-3">
                  <div>
                    <h4 className="font-bold text-lg">{b.guestName} <span className="text-xs font-normal opacity-60">(Архивировано: {b.archivedDate})</span></h4>
                    <p className="text-sm opacity-70">Проживание: {b.checkIn} — {b.checkOut}</p>
                  </div>
                  <div className="text-right">
                    <span className="bg-red-100 text-red-800 px-2 py-1 rounded text-xs font-bold">ARCHIVED</span>
                  </div>
                </div>
                
                <div className="grid md:grid-cols-2 gap-4 mt-2">
                  <div className="bg-white dark:bg-gray-800 p-3 rounded border dark:border-gray-600">
                    <h5 className="text-xs font-bold uppercase opacity-50 mb-2">История услуг:</h5>
                    <ul className="text-sm list-disc list-inside">
                      {b.services?.map((s, i) => <li key={i}>{s}</li>)}
                      {!b.services?.length && <li>Нет дополнительных услуг</li>}
                    </ul>
                  </div>
                  <div className="bg-black text-green-500 p-3 rounded font-mono text-xs flex flex-col justify-between">
                    <div>
                      <p>SECURITY LOG:</p>
                      <p>CAM ID: {b.cameraId}</p>
                      <p>REC_START: {b.checkIn} 14:00:00</p>
                      <p>REC_END: {b.checkOut} 12:00:00</p>
                    </div>
                    <div className="mt-2 text-right text-gray-500">[VIDEO FILE PROTECTED]</div>
                  </div>
                </div>
              </div>
            ))}
            {archivedBookings.length === 0 && <div className="text-center py-10 opacity-50">Архив пуст</div>}
          </div>
        </div>
      )}
      
      <AnimatePresence>
        {showAddRoom && (
          <AddRoomModal isDark={isDark} onClose={() => setShowAddRoom(false)} onAdd={handleAddRoom} />
        )}
      </AnimatePresence>
    </div>
  );
}

function AddRoomModal({ isDark, onClose, onAdd }: { isDark: boolean, onClose: () => void, onAdd: (room: any) => void }) {
  const [formData, setFormData] = useState({
    title: '',
    type: 'standard', // Boshlanishiga standart
    description: '',
    price: '',
    capacity: '1',
    image: '',
    location: ''
  });

  // Hamkor mehmonxonalarning tayyor rasmlari bazasi
  const partnerImages = [
    "https://images.unsplash.com/photo-1611892440504-42a792e24d32?auto=format&fit=crop&w=800&q=80",
    "https://images.unsplash.com/photo-1590490360182-c33d57733427?auto=format&fit=crop&w=800&q=80",
    "https://images.unsplash.com/photo-1566665797739-1674de7a421a?auto=format&fit=crop&w=800&q=80",
    "https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?auto=format&fit=crop&w=800&q=80",
    "https://images.unsplash.com/photo-1591088398332-8a7791972843?auto=format&fit=crop&w=800&q=80",
    "https://images.unsplash.com/photo-1560185007-cde436f6a4d0?auto=format&fit=crop&w=800&q=80"
  ];

  // Kompyuterdan rasm yuklash funksiyasi
  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      // Faylni vaqtincha URL ga aylantiramiz (ko'rsatish uchun)
      const imageUrl = URL.createObjectURL(file);
      setFormData({ ...formData, image: imageUrl });
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.image) return alert("Пожалуйста, выберите изображение!");
    
    // YANGI: Asosiy bazaga qo'shish funksiyasini chaqirish
    onAdd(formData); 
    
    alert("Номер успешно добавлен!");
    onClose();
  };
  
  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className={`rounded-xl p-6 w-full max-w-2xl max-h-[90vh] overflow-y-auto ${
        isDark ? 'bg-gray-800 border border-gray-700 text-white' : 'bg-white shadow-2xl text-gray-900'
      }`}>
        <div className="flex justify-between items-center mb-6">
          <h3 className="text-xl font-bold">Добавить новый номер</h3>
          <button onClick={onClose}><X /></button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            
            {/* 1. NOMI */}
            <div>
              <label className="block text-sm font-medium mb-1 opacity-70">Название</label>
              <input
                type="text"
                value={formData.title}
                onChange={e => setFormData({...formData, title: e.target.value})}
                className={`w-full p-2 border rounded ${isDark ? 'bg-gray-700 border-gray-600' : ''}`}
                required
                placeholder="Например: Супер Люкс"
              />
            </div>

            {/* 2. STATUS (SELECT) - Avtomatik taklif */}
            <div>
              <label className="block text-sm font-medium mb-1 opacity-70">Тип номера (Статус)</label>
              <select
                value={formData.type}
                onChange={e => setFormData({...formData, type: e.target.value})}
                className={`w-full p-2 border rounded ${isDark ? 'bg-gray-700 border-gray-600' : ''}`}
              >
                <option value="standard">Стандарт (Standard)</option>
                <option value="luxe">Люкс (Luxe)</option>
                <option value="family">Семейный (Family)</option>
              </select>
            </div>

            {/* 3. NARXI */}
            <div>
              <label className="block text-sm font-medium mb-1 opacity-70">Цена (₽)</label>
              <input
                type="number"
                value={formData.price}
                onChange={e => setFormData({...formData, price: e.target.value})}
                className={`w-full p-2 border rounded ${isDark ? 'bg-gray-700 border-gray-600' : ''}`}
                required
              />
            </div>

            {/* 4. SIG'IMI */}
            <div>
              <label className="block text-sm font-medium mb-1 opacity-70">Вместимость</label>
              <select
                value={formData.capacity}
                onChange={e => setFormData({...formData, capacity: e.target.value})}
                className={`w-full p-2 border rounded ${isDark ? 'bg-gray-700 border-gray-600' : ''}`}
              >
                {[1,2,3,4,5,6].map(num => <option key={num} value={num}>{num} чел.</option>)}
              </select>
            </div>
          </div>

          {/* 5. TAVSIF */}
          <div>
            <label className="block text-sm font-medium mb-1 opacity-70">Описание</label>
            <textarea
              value={formData.description}
              onChange={e => setFormData({...formData, description: e.target.value})}
              className={`w-full p-2 border rounded ${isDark ? 'bg-gray-700 border-gray-600' : ''}`}
              rows={2}
              required
            />
          </div>

          {/* 6. RASM TANLASH (KATTA O'ZGARISH) */}
          <div>
            <label className="block text-sm font-bold mb-2">Выберите фото</label>
            
            {/* a) Kompyuterdan yuklash */}
            <div className="mb-4">
               <label className={`flex items-center justify-center w-full p-4 border-2 border-dashed rounded-lg cursor-pointer hover:bg-gray-50 dark:hover:bg-gray-700 transition ${isDark ? 'border-gray-600' : 'border-gray-300'}`}>
                  <div className="flex flex-col items-center">
                    <Plus className="mb-1" />
                    <span className="text-sm">Загрузить с устройства</span>
                  </div>
                  <input type="file" className="hidden" accept="image/*" onChange={handleFileUpload} />
               </label>
            </div>

            {/* b) Hamkor mehmonxonalar rasmlari */}
            <p className="text-sm opacity-70 mb-2">Или выберите из галереи партнеров:</p>
            <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
              {partnerImages.map((img, idx) => (
                <div 
                  key={idx} 
                  onClick={() => setFormData({...formData, image: img})}
                  className={`relative cursor-pointer rounded-lg overflow-hidden h-16 border-2 transition ${formData.image === img ? 'border-blue-500 scale-105' : 'border-transparent opacity-70 hover:opacity-100'}`}
                >
                  <img src={img} className="w-full h-full object-cover" />
                  {formData.image === img && (
                    <div className="absolute inset-0 bg-blue-500/30 flex items-center justify-center">
                      <Check size={16} className="text-white" />
                    </div>
                  )}
                </div>
              ))}
            </div>

            {/* Tanlangan rasmni ko'rsatish */}
            {formData.image && (
              <div className="mt-4">
                <p className="text-sm opacity-70 mb-1">Выбрано:</p>
                <img src={formData.image} className="w-full h-40 object-cover rounded-lg border border-gray-300" />
              </div>
            )}
          </div>

          <div className="flex gap-3">
            <button 
              type="button" 
              onClick={onClose} 
              className="flex-1 py-3 bg-gray-200 text-gray-800 rounded-lg font-bold hover:bg-gray-300 transition-colors"
            >
              Отмена
            </button>
            <button 
              type="submit" 
              className="flex-1 py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-bold transition-colors"
            >
              Добавить номер
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

function EditRoomModal({ room, isDark, onClose }: { room: Room, isDark: boolean, onClose: () => void }) {
  const [formData, setFormData] = useState({
    title: room.title,
    description: room.description,
    price: room.price.toString(),
    capacity: room.capacity.toString(),
    image: room.image
  });
  
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    // Handle editing room
    console.log('Editing room', formData);
    onClose();
  };
  
  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4"
      onClick={onClose}
    >
      <motion.div 
        initial={{ scale: 0.9, y: 20 }}
        animate={{ scale: 1, y: 0 }}
        exit={{ scale: 0.9, y: 20 }}
        transition={{ type: "spring", damping: 25 }}
        className={`rounded-xl p-6 w-full max-w-md ${
          isDark ? 'bg-gray-800 border border-gray-700' : 'bg-white shadow-2xl'
        }`}
        onClick={e => e.stopPropagation()}
      >
        <div className="flex justify-between items-center mb-4">
          <h3 className="text-xl font-bold">Редактировать номер</h3>
          <button 
            onClick={onClose} 
            className={`p-1 rounded-full ${
              isDark ? 'hover:bg-gray-700 text-gray-400' : 'hover:bg-gray-100 text-gray-500'
            }`}
          >
            <X size={18} />
          </button>
        </div>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className={`block text-sm font-medium mb-1 ${
              isDark ? 'text-gray-300' : 'text-gray-700'
            }`}>Название</label>
            <input
              type="text"
              value={formData.title}
              onChange={e => setFormData({...formData, title: e.target.value})}
              className={`w-full px-3 py-2 rounded-lg border ${
                isDark ? 'bg-gray-700 border-gray-600 text-white' : 'bg-white border-gray-300'
              } focus:ring-2 focus:ring-blue-500`}
              required
            />
          </div>
          <div>
            <label className={`block text-sm font-medium mb-1 ${
              isDark ? 'text-gray-300' : 'text-gray-700'
            }`}>Описание</label>
            <textarea
              value={formData.description}
              onChange={e => setFormData({...formData, description: e.target.value})}
              className={`w-full px-3 py-2 rounded-lg border ${
                isDark ? 'bg-gray-700 border-gray-600 text-white' : 'bg-white border-gray-300'
              } focus:ring-2 focus:ring-blue-500`}
              rows={3}
              required
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className={`block text-sm font-medium mb-1 ${
                isDark ? 'text-gray-300' : 'text-gray-700'
              }`}>Цена (₽)</label>
              <input
                type="number"
                value={formData.price}
                onChange={e => setFormData({...formData, price: e.target.value})}
                className={`w-full px-3 py-2 rounded-lg border ${
                  isDark ? 'bg-gray-700 border-gray-600 text-white' : 'bg-white border-gray-300'
                } focus:ring-2 focus:ring-blue-500`}
                required
                min="0"
              />
            </div>
            <div>
              <label className={`block text-sm font-medium mb-1 ${
                isDark ? 'text-gray-300' : 'text-gray-700'
              }`}>Вместимость</label>
              <select
                value={formData.capacity}
                onChange={e => setFormData({...formData, capacity: e.target.value})}
                className={`w-full px-3 py-2 rounded-lg border ${
                  isDark ? 'bg-gray-700 border-gray-600 text-white' : 'bg-white border-gray-300'
                } focus:ring-2 focus:ring-blue-500`}
              >
                {[1,2,3,4,5].map(num => <option key={num} value={num}>{num} чел.</option>)}
              </select>
            </div>
          </div>
          <div>
            <label className={`block text-sm font-medium mb-1 ${
              isDark ? 'text-gray-300' : 'text-gray-700'
            }`}>URL изображения</label>
            <input
              type="text"
              value={formData.image}
              onChange={e => setFormData({...formData, image: e.target.value})}
              className={`w-full px-3 py-2 rounded-lg border ${
                isDark ? 'bg-gray-700 border-gray-600 text-white' : 'bg-white border-gray-300'
              } focus:ring-2 focus:ring-blue-500`}
              placeholder="https://..."
            />
          </div>
          <button 
            type="submit" 
            className="w-full py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors"
          >
            Сохранить изменения
          </button>
        </form>
      </motion.div>
    </motion.div>
  );
}

function NewsSection({ isDark }: { isDark: boolean }) {
  return (
    <section className="py-16 bg-gray-50 dark:bg-gray-900/50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <h2 className="text-3xl font-bold mb-10 text-center">Новости отеля</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {mockNews.map((item) => (
            <motion.div 
              key={item.id}
              whileHover={{ y: -5 }}
              className={`rounded-2xl overflow-hidden shadow-lg ${isDark ? 'bg-gray-800 border border-gray-700' : 'bg-white'}`}
            >
              <img src={item.image} className="w-full h-48 object-cover" alt={item.title} />
              <div className="p-6">
                <span className="text-blue-500 text-sm font-semibold">{item.date}</span>
                <h3 className="text-xl font-bold mt-2 mb-3">{item.title}</h3>
                <p className={`text-sm opacity-70 mb-4 line-clamp-2`}>{item.excerpt}</p>
                <button className="text-blue-600 font-bold hover:underline">Читать далее →</button>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}

function FeaturesSection({ isDark }: { isDark: boolean }) {
  const features = [
    {
      title: "Wi-Fi",
      description: "Бесплатный высокоскоростной интернет во всех номерах и общественных зонах",
      icon: "https://api.iconify.design/mdi:wifi.svg"
    },
    {
      title: "Бассейн",
      description: "Открытый бассейн с panoramic видом на море, работает с 8:00 до 20:00",
      icon: "https://api.iconify.design/mdi:pool.svg"
    },
    {
      title: "Ресторан",
      description: "Ресторан с авторской кухней, работающий круглосуточно",
      icon: "https://api.iconify.design/mdi:food.svg"
    }
  ];
  
  return (
    <section className="py-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <h2 className="text-3xl font-bold text-center mb-12">Удобства отеля</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {features.map((feature, index) => (
            <motion.div 
              key={index}
              initial={{ y: 50, opacity: 0 }}
              whileInView={{ y: 0, opacity: 1 }}
              transition={{ duration: 0.5, delay: index * 0.1 }}
              viewport={{ once: true }}
              className={`p-6 rounded-xl text-center ${
                isDark ? 'bg-gray-800 border border-gray-700' : 'bg-white shadow-lg'
              }`}
            >
              <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-blue-100 dark:bg-blue-900/50 flex items-center justify-center">
                <img src={feature.icon} alt="" className="w-8 h-8" />
              </div>
              <h3 className="text-xl font-semibold mb-2">{feature.title}</h3>
              <p className={isDark ? 'text-gray-400' : 'text-gray-600'}>{feature.description}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}

function Footer({ isDark }: { isDark: boolean }) {
  // Tepaga chiqish funksiyasi
  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <footer className={`py-8 mt-16 ${
      isDark ? 'bg-gray-900 border-t border-gray-800' : 'bg-gray-100 border-t border-gray-200'
    }`}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          <div>
            {/* LOGOTIPGA CLICK QO'SHILDI 👇 */}
            <h3 
              onClick={scrollToTop} 
              className="text-xl font-bold mb-4 text-blue-600 cursor-pointer hover:text-blue-700"
            >
              AURORA STAY
            </h3>
            <p className={`text-sm ${
              isDark ? 'text-gray-400' : 'text-gray-600'
            }`}>Лучший выбор для комфортного отдыха в сердце города</p>
          </div>
          <div>
            <h4 className="font-semibold mb-3">Контакты</h4>
            <ul className="space-y-2 text-sm">
              <li className={isDark ? 'text-gray-400' : 'text-gray-600'}>Адрес: ул. Орловская 10</li>
              <li className={isDark ? 'text-gray-400' : 'text-gray-600'}>Телефон: +7 (904) 857-14-13</li>
              <li className={isDark ? 'text-gray-400' : 'text-gray-600'}>Email: info@aurorastay.ru</li>
            </ul>
          </div>
          <div>
            <h4 className="font-semibold mb-3">Сервисы</h4>
            <ul className="space-y-2 text-sm">
              <li><a href="#" className={isDark ? 'text-gray-400 hover:text-blue-400' : 'text-gray-600 hover:text-blue-600'}>Ресторан</a></li>
              <li><a href="#" className={isDark ? 'text-gray-400 hover:text-blue-400' : 'text-gray-600 hover:text-blue-600'}>SPA-салон</a></li>
              <li><a href="#" className={isDark ? 'text-gray-400 hover:text-blue-400' : 'text-gray-600 hover:text-blue-600'}>Конференц-зал</a></li>
            </ul>
          </div>
          <div>
            <h4 className="font-semibold mb-3">Мы в соцсетях</h4>
            <div className="flex space-x-4"> {/* Instagram */}
              <a 
              href="https://www.instagram.com/abdulla_muzaffarovich/" 
              target="_blank" 
              rel="noopener noreferrer" className={isDark ? 'text-gray-400 hover:text-blue-400' : 'text-gray-600 hover:text-blue-600'}> Instagram
              </a>
              {/* Telegram */}
              <a 
              href="https://t.me/Abdulla_Muzaffarovich" 
              target="_blank" 
              rel="noopener noreferrer" className={isDark ? 'text-gray-400 hover:text-blue-400' : 'text-gray-600 hover:text-blue-600'}> Telegram
              </a>
              
              {/* Agar Twitter kerak bo'lmasa, buni o'chirib tashlashingiz mumkin */}
              <a 
              href="#" className={isDark ? 'text-gray-400 hover:text-blue-400' : 'text-gray-600 hover:text-blue-600'}> Twitter
              </a>
            </div>
          </div>
        </div>
        <div className="border-t mt-8 pt-8 text-center text-sm">
          <p className={isDark ? 'text-gray-500' : 'text-gray-400'}>© {new Date().getFullYear()} AURORA STAY. Все права защищены.</p>
        </div>
      </div>
    </footer>
  );
}

export default function HotelBookingSystem() {
  const [isDarkMode, setIsDarkMode] = useState(false);
  const [rooms, setRooms] = useState<Room[]>(mockRooms);
  const [bookings, setBookings] = useState<Booking[]>(mockBookings);
  
  // STATELARNI O'ZGARTIRDIK 👇
  const [viewRoom, setViewRoom] = useState<Room | null>(null); // Ko'rish uchun
  const [bookingRoom, setBookingRoom] = useState<Room | null>(null); // Bron uchun
  
  const [user, setUser] = useState<User | null>(null);
  const [showAuth, setShowAuth] = useState(false);
  const [view, setView] = useState<'home' | 'admin' | 'catalog'>('home');
  const [searchParams, setSearchParams] = useState({ checkIn: '', checkOut: '', guests: 1 });

  useEffect(() => { const saved = localStorage.getItem('hotel_user'); if (saved) setUser(JSON.parse(saved)); }, []);
  const handleLogin = (u: User) => { setUser(u); localStorage.setItem('hotel_user', JSON.stringify(u)); setShowAuth(false); };
  const handleLogout = () => { setUser(null); localStorage.removeItem('hotel_user'); setView('home'); };
  const toggleDarkMode = () => setIsDarkMode(!isDarkMode);
  
  const handleSearch = (data: any) => { setSearchParams(data); setView('catalog'); window.scrollTo(0, 0); };

  // Xonani shunchaki ko'rish (Bron qilish oynasi emas)
  const handleViewRoom = (room: Room) => {
    setViewRoom(room);
  };

  // Bron qilishga o'tish (Faqat "Забронировать" bosilganda)
  const handleStartBooking = () => {
    setViewRoom(null); // Detal oynasini yopamiz
    if (!user) {
      setShowAuth(true); // Agar user bo'lmasa, login so'raymiz
    } else {
      setBookingRoom(viewRoom); // Agar user bo'lsa, bron oynasini ochamiz
    }
  };

  return (
    <div className={`min-h-screen transition-colors duration-300 ${isDarkMode ? 'bg-gray-900 text-gray-100' : 'bg-gray-50 text-gray-900'}`}>
      <Header isDark={isDarkMode} toggleDarkMode={toggleDarkMode} user={user} onOpenAuth={() => setShowAuth(true)} onLogout={handleLogout} setView={setView} view={view} />
      
      <main>
        {view === 'admin' && user?.role === 'admin' ? (
          <div className="max-w-7xl mx-auto px-4 py-8"><AdminPanel rooms={rooms} setRooms={setRooms} bookings={bookings} setBookings={setBookings} isDark={isDarkMode}/></div>
        ) : view === 'catalog' ? (
          <CatalogView rooms={rooms} user={user} searchParams={searchParams} onBook={(r: Room) => { setViewRoom(r); }} onBack={() => setView('home')} isDark={isDarkMode} />
        ) : (
          <>
            <HeroSection isDark={isDarkMode} />
            <section id="booking" className="py-8 bg-gray-100 dark:bg-gray-800 scroll-mt-24"><div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8"><SearchForm isDark={isDarkMode} onSearch={handleSearch} /></div></section>
            
            {/* RoomCard bosilganda endi handleViewRoom ishlaydi */}
            <section id="rooms" className="py-16"><div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8"><h2 className="text-3xl font-bold mb-8 text-center">Доступные номера</h2><div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">{rooms.map(room => (<div key={room.id} onClick={() => handleViewRoom(room)} className="cursor-pointer"><RoomCard room={room} isDark={isDarkMode} /></div>))}</div></div></section>
            <section id="rooms" className="py-16">
              {/* Xonalar kodi bor joy */}
              </section>
              {/* MANA SHU YERGA QO'SHING 👇 */}
              <NewsSection isDark={isDarkMode} />
              <FeaturesSection isDark={isDarkMode} />
          </>
        )}
      </main>
      <Footer isDark={isDarkMode} />
      
      <AnimatePresence>
        {/* Faqat ko'rish oynasi */}
        {viewRoom && <RoomDetailsModal room={viewRoom} isDark={isDarkMode} onClose={() => setViewRoom(null)} onBookClick={handleStartBooking} />}
        
        {/* Haqiqiy bron qilish oynasi (user ma'lumotlari bilan) */}
        {bookingRoom && <BookingForm room={bookingRoom} user={user} isDark={isDarkMode} onClose={() => setBookingRoom(null)} />}
        
        {showAuth && <AuthModal onClose={() => setShowAuth(false)} onLogin={handleLogin} />}
      </AnimatePresence>
    </div>
  );
}
