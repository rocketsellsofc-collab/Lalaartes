/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  CheckCircle2, 
  Star, 
  Camera, 
  Gift, 
  Sparkles, 
  Clock, 
  Heart,
  ChevronRight,
  Plus,
  Calendar as CalendarIcon,
  User,
  Phone,
  PartyPopper,
  ChevronLeft,
  Check,
  Minus
} from 'lucide-react';
import { 
  format, 
  addMonths, 
  subMonths, 
  startOfMonth, 
  endOfMonth, 
  startOfWeek, 
  endOfWeek, 
  isSameMonth, 
  isSameDay, 
  addDays, 
  eachDayOfInterval,
  isBefore,
  startOfToday
} from 'date-fns';
import { ptBR } from 'date-fns/locale';
import ChatBot from './components/ChatBot';

// Custom WhatsApp Icon since Lucide doesn't have a branded one
const WhatsApp = ({ className }: { className?: string }) => (
  <svg 
    viewBox="0 0 24 24" 
    fill="currentColor" 
    className={className}
    xmlns="http://www.w3.org/2000/svg"
  >
    <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/>
  </svg>
);

const WHATSAPP_NUMBER = "5521997286476";
const WHATSAPP_LINK = `https://wa.me/${WHATSAPP_NUMBER}?text=Olá! Gostaria de reservar uma data para minha festa.`;

const kits = [
  {
    name: "Kit Essencial",
    price: "35",
    icon: <Heart className="text-pink-400" />,
    description: "Ideal para quem quer algo simples e bonito.",
    items: ["Painel personalizado", "Arco de bolas"],
    color: "bg-pink-50"
  },
  {
    name: "Kit Impacto",
    price: "50",
    icon: <Sparkles className="text-pink-500" />,
    description: "Perfeito para encantar os convidados.",
    items: [
      "Painel personalizado",
      "Arco de bolas",
      "1 vasinho + arranjo",
      "1 boleira",
      "3 bandejas",
      "1 display"
    ],
    color: "bg-pink-100"
  },
  {
    name: "Kit Charme",
    price: "70",
    icon: <Star className="text-amber-500" />,
    description: "Festa linda e elegante com aquele básico que funciona.",
    items: ["Painel personalizado", "Arco de bolas", "Mesa"],
    gift: "Um mimo especial",
    color: "bg-orange-50"
  },
  {
    name: "Kit Supremo",
    price: "90",
    icon: <Gift className="text-amber-600" />,
    description: "A experiência mais completa e sofisticada!",
    items: [
      "Painel personalizado",
      "Arco de bolas",
      "1 vasinho + arranjo",
      "1 boleira",
      "3 bandejas",
      "2 displays",
      "Mesa"
    ],
    gift: "Um mimo especial",
    color: "bg-stone-100"
  }
];

const extras = [
  { name: "Arco orgânico de mesa", price: "15" },
  { name: "Escadinha", price: "25" },
  { name: "Banquinho", price: "30" }
];

const testimonials = [
  {
    name: "Mariana Silva",
    text: "O kit pegue e monte salvou o aniversário da minha filha! Tudo lindo e super prático de montar.",
    rating: 5
  },
  {
    name: "Carla Oliveira",
    text: "Atendimento impecável e a decoração é de uma delicadeza sem igual. Recomendo muito!",
    rating: 5
  },
  {
    name: "Juliana Santos",
    text: "Preço justo e qualidade incrível. Minha mesa ficou digna de revista!",
    rating: 5
  }
];

function SchedulingSystem({ 
  selectedKit, 
  setSelectedKit 
}: { 
  selectedKit: string; 
  setSelectedKit: (kit: string) => void; 
}) {
  const [currentMonth, setCurrentMonth] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);
  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    eventType: '',
    time: '14:00'
  });
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [quantities, setQuantities] = useState<{ [key: string]: number }>({
    "Arco orgânico de mesa": 0,
    "Escadinha": 0,
    "Banquinho": 0
  });

  const updateQuantity = (name: string, delta: number) => {
    setQuantities(prev => ({
      ...prev,
      [name]: Math.max(0, (prev[name] || 0) + delta)
    }));
  };

  const totalExtras = useMemo(() => {
    return extras.reduce((acc, extra) => {
      return acc + (parseInt(extra.price) * (quantities[extra.name] || 0));
    }, 0);
  }, [quantities]);

  const days = useMemo(() => {
    const start = startOfWeek(startOfMonth(currentMonth));
    const end = endOfWeek(endOfMonth(currentMonth));
    return eachDayOfInterval({ start, end });
  }, [currentMonth]);

  const handlePrevMonth = () => setCurrentMonth(subMonths(currentMonth, 1));
  const handleNextMonth = () => setCurrentMonth(addMonths(currentMonth, 1));

  const handleDateClick = (day: Date) => {
    if (isBefore(day, startOfToday())) return;
    setSelectedDate(day);
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedDate) return;

    const selectedExtras = extras
      .filter(e => (quantities[e.name] || 0) > 0)
      .map(e => `${quantities[e.name]}x ${e.name}`)
      .join(', ');

    const message = `Olá! Gostaria de solicitar um agendamento:
*Nome:* ${formData.name}
*Telefone:* ${formData.phone}
*Tipo de Evento:* ${formData.eventType}
*Kit Escolhido:* ${selectedKit || 'Não selecionado'}
*Data:* ${format(selectedDate, 'dd/MM/yyyy')}
*Horário:* ${formData.time}
${selectedExtras ? `\n*Itens Extras:* ${selectedExtras}\n*Total dos Extras:* R$${totalExtras}` : ''}

Poderia confirmar a disponibilidade?`;

    window.open(`https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`, '_blank');
    setIsSubmitted(true);
  };

  return (
    <section id="scheduling" className="py-20 px-4 bg-pink-50">
      <div className="container mx-auto max-w-5xl">
        <div className="text-center mb-16">
          <h2 className="text-3xl md:text-4xl font-bold text-stone-900 mb-4">
            Reserve Sua Data
          </h2>
          <p className="text-stone-600 italic">Verifique nossa disponibilidade e agende seu momento</p>
        </div>

        <div className="bg-white rounded-3xl shadow-xl overflow-hidden border border-pink-100">
          <div className="grid grid-cols-1 lg:grid-cols-2">
            {/* Calendar Side */}
            <div className="p-8 border-b lg:border-b-0 lg:border-r border-stone-100">
              <div className="flex items-center justify-between mb-8">
                <h3 className="text-xl font-bold text-stone-800 capitalize">
                  {format(currentMonth, 'MMMM yyyy', { locale: ptBR })}
                </h3>
                <div className="flex gap-2">
                  <button onClick={handlePrevMonth} className="p-2 hover:bg-stone-100 rounded-full transition-colors">
                    <ChevronLeft className="w-5 h-5" />
                  </button>
                  <button onClick={handleNextMonth} className="p-2 hover:bg-stone-100 rounded-full transition-colors">
                    <ChevronRight className="w-5 h-5" />
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-7 gap-1 mb-4">
                {['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'].map(day => (
                  <div key={day} className="text-center text-xs font-bold text-stone-400 py-2">
                    {day}
                  </div>
                ))}
                {days.map((day, i) => {
                  const isCurrentMonth = isSameMonth(day, currentMonth);
                  const isSelected = selectedDate && isSameDay(day, selectedDate);
                  const isPast = isBefore(day, startOfToday());
                  
                  return (
                    <button
                      key={i}
                      disabled={isPast}
                      onClick={() => handleDateClick(day)}
                      className={`
                        aspect-square flex items-center justify-center rounded-xl text-sm transition-all relative
                        ${!isCurrentMonth ? 'text-stone-300' : 'text-stone-700'}
                        ${isSelected ? 'bg-pink-500 text-white font-bold shadow-lg scale-110 z-10' : 'hover:bg-pink-50'}
                        ${isPast ? 'opacity-30 cursor-not-allowed' : 'cursor-pointer'}
                      `}
                    >
                      {format(day, 'd')}
                      {isSelected && (
                        <motion.div 
                          layoutId="activeDate"
                          className="absolute inset-0 border-2 border-pink-500 rounded-xl"
                        />
                      )}
                    </button>
                  );
                })}
              </div>
              
              <div className="flex items-center gap-4 mt-6 text-xs text-stone-500">
                <div className="flex items-center gap-1">
                  <div className="w-3 h-3 bg-pink-500 rounded-full"></div>
                  <span>Selecionado</span>
                </div>
                <div className="flex items-center gap-1">
                  <div className="w-3 h-3 bg-stone-100 border border-stone-200 rounded-full"></div>
                  <span>Disponível</span>
                </div>
              </div>
            </div>

            {/* Form Side */}
            <div className="p-8 bg-stone-50/50">
              {isSubmitted ? (
                <motion.div 
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="h-full flex flex-col items-center justify-center text-center space-y-4"
                >
                  <div className="w-20 h-20 bg-green-100 text-green-600 rounded-full flex items-center justify-center mb-4">
                    <CheckCircle2 className="w-10 h-10" />
                  </div>
                  <h3 className="text-2xl font-bold text-stone-900">Pedido Enviado!</h3>
                  <p className="text-stone-600">
                    Sua solicitação foi enviada via WhatsApp. Entraremos em contato em breve para confirmar.
                  </p>
                  <button 
                    onClick={() => setIsSubmitted(false)}
                    className="text-pink-600 font-bold hover:underline"
                  >
                    Fazer outro agendamento
                  </button>
                </motion.div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-6">
                  <div className="space-y-2">
                    <label className="text-sm font-bold text-stone-700 flex items-center gap-2">
                      <User className="w-4 h-4 text-pink-400" /> Nome Completo
                    </label>
                    <input
                      required
                      type="text"
                      name="name"
                      value={formData.name}
                      onChange={handleInputChange}
                      placeholder="Como podemos te chamar?"
                      className="w-full p-3 rounded-xl border border-stone-200 focus:ring-2 focus:ring-pink-300 focus:border-pink-500 outline-none transition-all bg-white"
                    />
                  </div>

                  <div className="space-y-2">
                    <label className="text-sm font-bold text-stone-700 flex items-center gap-2">
                      <Phone className="w-4 h-4 text-pink-400" /> WhatsApp
                    </label>
                    <input
                      required
                      type="tel"
                      name="phone"
                      value={formData.phone}
                      onChange={handleInputChange}
                      placeholder="(00) 00000-0000"
                      className="w-full p-3 rounded-xl border border-stone-200 focus:ring-2 focus:ring-pink-300 focus:border-pink-500 outline-none transition-all bg-white"
                    />
                  </div>

                  <div className="space-y-2">
                    <label className="text-sm font-bold text-stone-700 flex items-center gap-2">
                      <Sparkles className="w-4 h-4 text-pink-400" /> Escolha seu Kit
                    </label>
                    <div className="grid grid-cols-2 gap-2">
                      {kits.map((kit) => (
                        <label 
                          key={kit.name}
                          className={`
                            flex flex-col p-3 rounded-xl border cursor-pointer transition-all
                            ${selectedKit === kit.name 
                              ? 'border-pink-500 bg-pink-50 ring-1 ring-pink-500' 
                              : 'border-stone-200 bg-white hover:border-pink-200'}
                          `}
                        >
                          <input 
                            type="radio" 
                            name="selectedKit" 
                            value={kit.name}
                            checked={selectedKit === kit.name}
                            onChange={(e) => setSelectedKit(e.target.value)}
                            className="sr-only"
                            required
                          />
                          <span className="text-xs font-bold text-stone-800">{kit.name}</span>
                          <span className="text-[10px] text-stone-500">R${kit.price}</span>
                        </label>
                      ))}
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <label className="text-sm font-bold text-stone-700 flex items-center gap-2">
                        <PartyPopper className="w-4 h-4 text-pink-400" /> Tipo de Evento
                      </label>
                      <select
                        required
                        name="eventType"
                        value={formData.eventType}
                        onChange={handleInputChange}
                        className="w-full p-3 rounded-xl border border-stone-200 focus:ring-2 focus:ring-pink-300 focus:border-pink-500 outline-none transition-all bg-white"
                      >
                        <option value="">Selecione...</option>
                        <option value="Aniversário Infantil">Aniversário Infantil</option>
                        <option value="Chá de Bebê">Chá de Bebê</option>
                        <option value="Batizado">Batizado</option>
                        <option value="Noivado/Casamento">Noivado/Casamento</option>
                        <option value="Outro">Outro</option>
                      </select>
                    </div>

                    <div className="space-y-2">
                      <label className="text-sm font-bold text-stone-700 flex items-center gap-2">
                        <Clock className="w-4 h-4 text-pink-400" /> Horário
                      </label>
                      <input
                        required
                        type="time"
                        name="time"
                        value={formData.time}
                        onChange={handleInputChange}
                        className="w-full p-3 rounded-xl border border-stone-200 focus:ring-2 focus:ring-pink-300 focus:border-pink-500 outline-none transition-all bg-white"
                      />
                    </div>
                  </div>

                  {/* Extras Integration */}
                  <div className="space-y-4 pt-4 border-t border-stone-100">
                    <label className="text-sm font-bold text-stone-700 flex items-center gap-2">
                      <Plus className="w-4 h-4 text-pink-400" /> Adicionar Itens Extras (Opcional)
                    </label>
                    <div className="space-y-3">
                      {extras.map((extra) => (
                        <div key={extra.name} className="flex items-center justify-between p-3 bg-white rounded-xl border border-stone-100 shadow-sm">
                          <div className="flex flex-col">
                            <span className="text-xs font-medium text-stone-800">{extra.name}</span>
                            <span className="text-[10px] text-stone-500">R${extra.price} cada</span>
                          </div>
                          
                          <div className="flex items-center gap-3 bg-stone-50 p-1 rounded-lg border border-stone-100">
                            <button 
                              type="button"
                              onClick={() => updateQuantity(extra.name, -1)}
                              className="w-6 h-6 flex items-center justify-center rounded-md hover:bg-white hover:shadow-sm transition-all text-stone-400 hover:text-pink-500"
                            >
                              <Minus className="w-3 h-3" />
                            </button>
                            <span className="w-4 text-center text-xs font-bold text-stone-800">{quantities[extra.name] || 0}</span>
                            <button 
                              type="button"
                              onClick={() => updateQuantity(extra.name, 1)}
                              className="w-6 h-6 flex items-center justify-center rounded-md hover:bg-white hover:shadow-sm transition-all text-stone-400 hover:text-pink-500"
                            >
                              <Plus className="w-3 h-3" />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                    {totalExtras > 0 && (
                      <div className="p-3 bg-pink-50 rounded-xl border border-pink-100 flex justify-between items-center">
                        <span className="text-xs font-bold text-stone-700">Total Extras:</span>
                        <span className="text-sm font-bold text-pink-600">R${totalExtras}</span>
                      </div>
                    )}
                  </div>

                  <div className="pt-4">
                    <button
                      disabled={!selectedDate}
                      type="submit"
                      className={`w-full py-4 rounded-xl font-bold flex items-center justify-center gap-2 transition-all ${
                        selectedDate 
                          ? 'bg-pink-500 text-white shadow-lg hover:bg-pink-600' 
                          : 'bg-stone-200 text-stone-400 cursor-not-allowed'
                      }`}
                    >
                      {selectedDate ? (
                        <>
                          <CalendarIcon className="w-5 h-5" />
                          Solicitar Reserva para {format(selectedDate, 'dd/MM')}
                        </>
                      ) : (
                        'Selecione uma data no calendário'
                      )}
                    </button>
                  </div>
                </form>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

const galleryImages = [
  {
    url: "https://i.pinimg.com/736x/04/a3/c6/04a3c6d36b702c4992d749b3e7d156b8.jpg",
    alt: "Chá de Revelação - Boy or Girl",
    label: "Chá de Revelação",
    featured: true
  },
  { url: "https://i.pinimg.com/736x/ac/d9/92/acd992819900528047b7114762616972.jpg", alt: "Decoração 1" },
  { url: "https://i.pinimg.com/736x/93/db/25/93db25d6a9f608b906bc490708045afe.jpg", alt: "Decoração 2" },
  { url: "https://i.pinimg.com/736x/36/67/6a/36676a148e31562dc90176d51264a9c9.jpg", alt: "Decoração 3" },
  { url: "https://i.pinimg.com/736x/81/06/75/810675bc1e626de12f89f3432ef1b6c8.jpg", alt: "Decoração 4" },
  { url: "https://i.pinimg.com/736x/ca/cc/ef/cacceff5e92dcd6c77c5460bddda73b0.jpg", alt: "Decoração 5" },
  { url: "https://i.pinimg.com/736x/21/00/82/2100824fbd6233819073b18d819e67f1.jpg", alt: "Decoração 6" },
  { url: "https://i.pinimg.com/736x/c1/4b/59/c14b5975b7043b763f477f35fb8bb1dc.jpg", alt: "Decoração 7" }
];

export default function App() {
  const [selectedKit, setSelectedKit] = useState<string>('');

  const handleKitSelect = (kitName: string) => {
    setSelectedKit(kitName);
    const element = document.getElementById('scheduling');
    if (element) {
      element.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <div className="min-h-screen flex flex-col">
      {/* Header */}
      <header className="fixed top-0 left-0 right-0 z-50 bg-white/80 backdrop-blur-md border-b border-pink-100">
        <div className="container mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-pink-500 rounded-full flex items-center justify-center">
              <Sparkles className="w-5 h-5 text-white" />
            </div>
            <span className="font-bold text-stone-800 tracking-tight">Lala Artes</span>
          </div>
          <nav className="hidden md:flex items-center gap-8">
            <a href="#kits" className="text-sm font-medium text-stone-600 hover:text-pink-500 transition-colors">Kits</a>
            <a href="#scheduling" className="text-sm font-medium text-stone-600 hover:text-pink-500 transition-colors">Reservar</a>
            <a href="#gallery" className="text-sm font-medium text-stone-600 hover:text-pink-500 transition-colors">Galeria</a>
          </nav>
          <a 
            href={WHATSAPP_LINK}
            target="_blank"
            rel="noopener noreferrer"
            className="bg-pink-500 text-white px-4 py-2 rounded-full text-sm font-bold hover:bg-pink-600 transition-all shadow-sm"
          >
            WhatsApp
          </a>
        </div>
      </header>

      <main className="flex-grow">
        {/* Hero Section */}
      <section className="relative min-h-[90vh] flex items-center justify-center overflow-hidden bg-brand-pink pt-20 pb-12 px-4">
        <div className="absolute inset-0 z-0 opacity-20">
          <img 
            src="https://picsum.photos/seed/party/1920/1080?blur=5" 
            alt="Background" 
            className="w-full h-full object-cover"
            referrerPolicy="no-referrer"
          />
        </div>
        
        <div className="container mx-auto max-w-4xl text-center relative z-10">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            <span className="inline-block px-4 py-1 rounded-full bg-pink-200 text-pink-700 text-sm font-semibold mb-6 tracking-wide uppercase">
              Lala Artes – Festa na Mesa
            </span>
            <h1 className="text-4xl md:text-6xl lg:text-7xl font-bold text-stone-900 leading-tight mb-6">
              Transforme sua festa em um <span className="text-pink-500 italic">momento inesquecível!</span>
            </h1>
            <p className="text-lg md:text-xl text-stone-600 mb-10 max-w-2xl mx-auto leading-relaxed">
              Decorações personalizadas no estilo <strong>Pegue e Monte</strong>, práticas, lindas e com preço que cabe no seu bolso.
            </p>
            
            <div className="flex flex-col items-center gap-4">
              <a 
                href={WHATSAPP_LINK}
                target="_blank"
                rel="noopener noreferrer"
                className="cta-button w-full sm:w-auto"
              >
                <WhatsApp className="w-6 h-6" />
                Reservar minha data agora
              </a>
              
              <div className="flex items-center gap-2 text-pink-600 font-medium animate-pulse">
                <Clock className="w-4 h-4" />
                <span>Vagas limitadas por data – Reserve com antecedência!</span>
              </div>
            </div>
          </motion.div>
        </div>
        
        {/* Decorative elements */}
        <div className="absolute -bottom-12 -left-12 w-64 h-64 bg-pink-200 rounded-full blur-3xl opacity-50"></div>
        <div className="absolute -top-12 -right-12 w-64 h-64 bg-orange-100 rounded-full blur-3xl opacity-50"></div>
      </section>

      {/* Kits Section */}
      <section id="kits" className="py-20 px-4 bg-white">
        <div className="container mx-auto max-w-6xl">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-stone-900 mb-4">
              Conheça Nossos Kits “Pegue e Monte”
            </h2>
            <div className="w-24 h-1 bg-pink-300 mx-auto rounded-full"></div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {kits.map((kit, index) => (
              <motion.div
                key={kit.name}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.1 }}
                className={`rounded-3xl p-8 flex flex-col h-full border border-stone-100 shadow-sm hover:shadow-xl transition-all duration-300 group ${kit.color}`}
              >
                <div className="mb-6 flex justify-between items-start">
                  <div className="p-3 bg-white rounded-2xl shadow-sm">
                    {kit.icon}
                  </div>
                  <div className="text-right">
                    <span className="text-sm text-stone-500 font-medium">A partir de</span>
                    <div className="text-3xl font-bold text-stone-900">R${kit.price}</div>
                  </div>
                </div>

                <h3 className="text-2xl font-bold text-stone-900 mb-3">{kit.name}</h3>
                <p className="text-stone-600 text-sm mb-6 flex-grow">
                  {kit.description}
                </p>

                <ul className="space-y-3 mb-8">
                  {kit.items.map((item) => (
                    <li key={item} className="flex items-start gap-2 text-sm text-stone-700">
                      <CheckCircle2 className="w-4 h-4 text-pink-500 mt-0.5 shrink-0" />
                      <span>{item}</span>
                    </li>
                  ))}
                  {kit.gift && (
                    <li className="flex items-start gap-2 text-sm text-pink-600 font-semibold">
                      <Gift className="w-4 h-4 mt-0.5 shrink-0" />
                      <span>{kit.gift}</span>
                    </li>
                  )}
                </ul>

                <button 
                  onClick={() => handleKitSelect(kit.name)}
                  className="w-full py-3 px-4 bg-white text-pink-600 border-2 border-pink-200 rounded-xl font-bold hover:bg-pink-500 hover:text-white hover:border-pink-500 transition-colors text-center"
                >
                  Quero esse kit
                </button>
              </motion.div>
            ))}
          </div>

          <div className="mt-16 text-center">
            <button 
              onClick={() => handleKitSelect('')}
              className="inline-flex items-center gap-2 text-pink-600 font-bold text-lg hover:underline cursor-pointer"
            >
              Quero garantir meu kit agora
              <ChevronRight className="w-5 h-5" />
            </button>
          </div>
        </div>
      </section>

      <SchedulingSystem selectedKit={selectedKit} setSelectedKit={setSelectedKit} />

      {/* Gallery Section */}
      <section id="gallery" className="py-20 px-4 bg-white">
        <div className="container mx-auto max-w-6xl">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-stone-900 mb-4">
              Veja como sua festa pode ficar
            </h2>
            <p className="text-stone-600">Inspirações reais de nossos clientes</p>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {galleryImages.map((img, index) => (
              <motion.div
                key={index}
                whileHover={{ scale: 1.02 }}
                className={`aspect-square rounded-2xl overflow-hidden bg-stone-100 relative group ${img.featured ? 'border-2 border-pink-200' : ''}`}
              >
                <img 
                  src={img.url} 
                  alt={img.alt}
                  className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                  referrerPolicy="no-referrer"
                />
                <div className="absolute inset-0 bg-pink-500/20 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                  <Camera className="text-white w-8 h-8" />
                </div>
                {img.label && (
                  <div className="absolute bottom-2 left-2 bg-white/90 backdrop-blur-sm px-2 py-1 rounded-lg text-[10px] font-bold text-pink-600 uppercase tracking-wider">
                    {img.label}
                  </div>
                )}
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Social Proof */}
      <section className="py-20 px-4 bg-pink-50">
        <div className="container mx-auto max-w-6xl">
          <div className="text-center mb-16">
            <h2 className="text-3xl font-bold text-stone-900 mb-4">
              O que dizem nossas clientes
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {testimonials.map((t, i) => (
              <div key={i} className="bg-white p-8 rounded-3xl shadow-sm border border-pink-100">
                <div className="flex gap-1 mb-4">
                  {[...Array(t.rating)].map((_, i) => (
                    <Star key={i} className="w-4 h-4 fill-amber-400 text-amber-400" />
                  ))}
                </div>
                <p className="text-stone-700 italic mb-6">"{t.text}"</p>
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-pink-200 flex items-center justify-center font-bold text-pink-600">
                    {t.name[0]}
                  </div>
                  <span className="font-bold text-stone-900">{t.name}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Final CTA */}
      <section className="py-24 px-4 bg-stone-900 text-white relative overflow-hidden">
        <div className="absolute top-0 left-0 w-full h-full opacity-10 pointer-events-none">
          <img 
            src="https://picsum.photos/seed/sparkle/1920/1080" 
            alt="Pattern" 
            className="w-full h-full object-cover"
            referrerPolicy="no-referrer"
          />
        </div>
        
        <div className="container mx-auto max-w-4xl text-center relative z-10">
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
          >
            <h2 className="text-4xl md:text-5xl font-bold mb-6">
              Garanta sua data antes que esgote!
            </h2>
            <p className="text-xl text-stone-300 mb-10 max-w-2xl mx-auto">
              O modelo <strong>Pegue e Monte</strong> é a forma mais prática e econômica de ter a festa dos seus sonhos. Não deixe para a última hora!
            </p>
            
            <a 
              href={WHATSAPP_LINK}
              target="_blank"
              rel="noopener noreferrer"
              className="cta-button inline-flex text-xl py-6 px-12"
            >
              <WhatsApp className="w-8 h-8" />
              Falar no WhatsApp agora
            </a>
            
            <p className="mt-8 text-stone-400 text-sm">
              Respondemos rapidinho! 🌸
            </p>
          </motion.div>
        </div>
      </section>

      {/* Floating WhatsApp Button for Mobile */}
      <a 
        href={WHATSAPP_LINK}
        target="_blank"
        rel="noopener noreferrer"
        className="fixed bottom-24 right-6 z-50 bg-green-500 text-white p-4 rounded-full shadow-2xl hover:bg-green-600 transition-all transform hover:scale-110 active:scale-95 md:hidden"
      >
        <WhatsApp className="w-8 h-8" />
      </a>
      </main>

      {/* Footer */}
      <footer className="bg-stone-900 text-stone-400 py-12 px-4 border-t border-stone-800">
        <div className="container mx-auto max-w-6xl">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-12 mb-12">
            <div>
              <div className="flex items-center gap-2 mb-6">
                <div className="w-8 h-8 bg-pink-500 rounded-full flex items-center justify-center">
                  <Sparkles className="w-5 h-5 text-white" />
                </div>
                <span className="font-bold text-white text-xl tracking-tight">Lala Artes</span>
              </div>
              <p className="text-sm leading-relaxed">
                Especialistas em decorações Pegue e Monte no Rio de Janeiro. Transformamos sua mesa em um cenário de sonhos com praticidade e economia.
              </p>
            </div>
            <div>
              <h4 className="text-white font-bold mb-6">Links Rápidos</h4>
              <ul className="space-y-4 text-sm">
                <li><a href="#kits" className="hover:text-pink-400 transition-colors">Nossos Kits</a></li>
                <li><a href="#scheduling" className="hover:text-pink-400 transition-colors">Reserve sua Data</a></li>
                <li><a href="#gallery" className="hover:text-pink-400 transition-colors">Galeria de Fotos</a></li>
              </ul>
            </div>
            <div>
              <h4 className="text-white font-bold mb-6">Contato</h4>
              <ul className="space-y-4 text-sm">
                <li className="flex items-center gap-2">
                  <WhatsApp className="w-4 h-4 text-pink-500" />
                  <span>(21) 99728-6476</span>
                </li>
                <li>Rio de Janeiro - RJ</li>
              </ul>
            </div>
          </div>
          <div className="pt-8 border-t border-stone-800 text-center text-xs">
            <p>&copy; {new Date().getFullYear()} Lala Artes - Pegue e Monte. Todos os direitos reservados.</p>
          </div>
        </div>
      </footer>

      <ChatBot />
    </div>
  );
}
