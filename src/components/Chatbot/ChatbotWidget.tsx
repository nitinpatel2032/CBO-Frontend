import React, { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import {
  FaRobot,
  FaPaperPlane,
  FaMicrophone,
  FaMicrophoneSlash,
  FaTimes,
  FaExpand,
  FaCompress,
  FaTrashAlt,
  FaSearch,
  FaBoxes,
  FaPills,
  FaUsers,
  FaTruck,
  FaFileInvoiceDollar,
  FaBook,
  FaPhoneAlt,
  FaEnvelope,
  FaExternalLinkAlt,
  FaWarehouse,
  FaShieldAlt,
  FaChartLine,
  FaDownload,
  FaPlus,
  FaCheckCircle,
  FaVolumeUp,
  FaVolumeMute,
  FaTrophy,
  FaUserTie,
  FaCopy,
  FaCheck,
  FaPause,
  FaPlay,
  FaStop,
  FaHistory,
  FaTerminal,
} from "react-icons/fa";
import { HiSparkles } from "react-icons/hi2";
import axiosInstance from "@/helper/axiosInstance";

interface ChatMessage {
  id: string;
  sender: "user" | "bot";
  text: string;
  timestamp: string;
  cards?: any[];
  suggestions?: string[];
}

interface ChatbotWidgetProps {
  currentScenario?: "A" | "B";
}

const SLASH_COMMANDS = [
  { cmd: "/stock", label: "Check Stock Levels", hiLabel: "दवा स्टॉक चेक करें", desc: "View real-time batch inventory" },
  { cmd: "/expiry", label: "Expiring Batches", hiLabel: "एक्सपायरी बैच लिस्ट", desc: "Batches expiring in 90 days" },
  { cmd: "/rep", label: "Field Representatives", hiLabel: "मेडिकल प्रतिनिधि (MR)", desc: "Directory, targets & DCR" },
  { cmd: "/rank", label: "MR Sales Leaderboard", hiLabel: "सेल्स लीडरबोर्ड", desc: "Live target vs achievement" },
  { cmd: "/pl", label: "Financial & P&L Report", hiLabel: "वित्तीय P&L रिपोर्ट", desc: "Revenue, gross margin & dues" },
  { cmd: "/deadstock", label: "Dead Stock Predictor", hiLabel: "डेड-स्टॉक नुकसान अनुमान", desc: "AI expiry loss prediction" },
  { cmd: "/credit", label: "Customer Credit Risk", hiLabel: "ग्राहक क्रेडिट हेल्थ", desc: "Buyer health score & risk" },
  { cmd: "/bill", label: "Voice to Invoice Draft", hiLabel: "वॉइस-टू-इनवॉइस ड्राफ्ट", desc: "Quick billing draft copilot" },
];

const HINDI_QUICK_SUGGESTIONS = [
  "📊 समग्र सारांश",
  "👔 फील्ड MRs",
  "🎯 सेल्स लीडरबोर्ड",
  "💊 स्टॉक लेवल चेक करें",
  "⚠️ एक्सपायरी बैच लिस्ट",
  "💰 ग्राहक खाता व उधारी",
  "📈 वित्तीय P&L रिपोर्ट",
  "🔮 डेड-स्टॉक नुकसान",
];

const ENGLISH_QUICK_SUGGESTIONS = [
  "📊 Overview summary",
  "👔 Field Representatives",
  "🎯 MR Leaderboard",
  "📈 Financial & P&L report",
  "💊 Check stock levels",
  "⚠️ Expiring batches",
  "💰 Customer credit health",
  "🔮 Dead-stock prediction",
];

export const ChatbotWidget: React.FC<ChatbotWidgetProps> = () => {
  const navigate = useNavigate();
  const [isOpen, setIsOpen] = useState<boolean>(false);
  const [isExpanded, setIsExpanded] = useState<boolean>(false);
  const [input, setInput] = useState<string>("");
  const [loading, setLoading] = useState<boolean>(false);
  const [isListening, setIsListening] = useState<boolean>(false);
  const [copied, setCopied] = useState<boolean>(false);
  const [language, setLanguage] = useState<"en" | "hi">("en");
  const [isTtsEnabled, setIsTtsEnabled] = useState<boolean>(false);
  const [isSpeaking, setIsSpeaking] = useState<boolean>(false);
  const [isPaused, setIsPaused] = useState<boolean>(false);
  const [speechRate, setSpeechRate] = useState<number>(0.9);
  const [copiedMsgId, setCopiedMsgId] = useState<string | null>(null);
  const [recentSearches, setRecentSearches] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem("cbo_recent_searches");
      return saved ? JSON.parse(saved) : ["Check stock levels", "Field Representatives", "Financial & P&L report"];
    } catch {
      return ["Check stock levels", "Field Representatives", "Financial & P&L report"];
    }
  });

  const [quickSuggestions, setQuickSuggestions] = useState<string[]>(ENGLISH_QUICK_SUGGESTIONS);

  // Floating button visibility & draggable position
  const [isFloatingHidden, setIsFloatingHidden] = useState<boolean>(() => {
    try {
      return localStorage.getItem("cbo_bot_floating_hidden") === "true";
    } catch {
      return false;
    }
  });

  const [position, setPosition] = useState<{ x?: number; y?: number }>(() => {
    try {
      const saved = localStorage.getItem("cbo_bot_btn_pos");
      return saved ? JSON.parse(saved) : {};
    } catch {
      return {};
    }
  });

  const isDraggingRef = useRef(false);
  const startCoordRef = useRef({ x: 0, y: 0, startLeft: 0, startTop: 0 });
  const hasDraggedRef = useRef(false);

  const handleStartDrag = (clientX: number, clientY: number, elem: HTMLElement) => {
    const rect = elem.getBoundingClientRect();
    isDraggingRef.current = true;
    hasDraggedRef.current = false;
    startCoordRef.current = {
      x: clientX,
      y: clientY,
      startLeft: rect.left,
      startTop: rect.top,
    };

    const handleMove = (e: MouseEvent | TouchEvent) => {
      if (!isDraggingRef.current) return;
      const curX = "touches" in e ? e.touches[0].clientX : e.clientX;
      const curY = "touches" in e ? e.touches[0].clientY : e.clientY;
      const dx = curX - startCoordRef.current.x;
      const dy = curY - startCoordRef.current.y;

      if (Math.abs(dx) > 5 || Math.abs(dy) > 5) {
        hasDraggedRef.current = true;
      }

      const newLeft = Math.max(10, Math.min(window.innerWidth - 65, startCoordRef.current.startLeft + dx));
      const newTop = Math.max(60, Math.min(window.innerHeight - 70, startCoordRef.current.startTop + dy));
      setPosition({ x: newLeft, y: newTop });
    };

    const handleEnd = () => {
      if (isDraggingRef.current) {
        isDraggingRef.current = false;
        if (hasDraggedRef.current) {
          setPosition((latest) => {
            if (latest.x !== undefined && latest.y !== undefined) {
              try {
                localStorage.setItem("cbo_bot_btn_pos", JSON.stringify(latest));
              } catch {}
            }
            return latest;
          });
        }
      }
      window.removeEventListener("mousemove", handleMove);
      window.removeEventListener("mouseup", handleEnd);
      window.removeEventListener("touchmove", handleMove);
      window.removeEventListener("touchend", handleEnd);
    };

    window.addEventListener("mousemove", handleMove);
    window.addEventListener("mouseup", handleEnd);
    window.addEventListener("touchmove", handleMove);
    window.addEventListener("touchend", handleEnd);
  };

  const [messages, setMessages] = useState<ChatMessage[]>(() => {
    const saved = sessionStorage.getItem("cbo_chat_history");
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {}
    }
    return [
      {
        id: "msg-welcome",
        sender: "bot",
        text: "👋 Hi! I am your **CBO AI Enterprise Assistant**.\n\nYou can search for medicines, batch stocks, expiries, customer & supplier directories, sales invoices, purchase orders, ledger balances, P&L reports, or audit logs.",
        timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
        suggestions: [
          "📊 Overview summary",
          "📈 Financial & P&L report",
          "💊 Check stock levels",
          "⚠️ Expiring batches",
          "👥 Customer contacts",
        ],
      },
    ];
  });

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const recognitionRef = useRef<any>(null);

  // Sync suggestion language & fetch dynamic suggestions
  useEffect(() => {
    setQuickSuggestions(language === "hi" ? HINDI_QUICK_SUGGESTIONS : ENGLISH_QUICK_SUGGESTIONS);
    axiosInstance
      .get("/assistant/suggestions", { params: { language } })
      .then((res) => {
        if (res.data?.suggestions?.length) {
          setQuickSuggestions(res.data.suggestions);
        }
      })
      .catch(() => {});
  }, [language]);

  // Save history to session storage
  useEffect(() => {
    try {
      sessionStorage.setItem("cbo_chat_history", JSON.stringify(messages));
    } catch (e) {}
  }, [messages]);

  // Scroll to bottom on new message
  useEffect(() => {
    if (isOpen) {
      messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }
  }, [messages, isOpen, loading]);

  // Keyboard shortcut listener (Ctrl + / or Alt + C)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey && e.key === "/") || (e.altKey && e.key.toLowerCase() === "c")) {
        e.preventDefault();
        setIsOpen((prev) => !prev);
      }
    };
    const handleToggle = () => setIsOpen((prev) => !prev);
    const handleOpen = () => setIsOpen(true);
    window.addEventListener("keydown", handleKeyDown);
    window.addEventListener("toggle-cbo-assistant", handleToggle);
    window.addEventListener("open-cbo-assistant", handleOpen);
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      window.removeEventListener("toggle-cbo-assistant", handleToggle);
      window.removeEventListener("open-cbo-assistant", handleOpen);
    };
  }, []);

  // Focus input when opened
  useEffect(() => {
    if (isOpen) {
      setTimeout(() => inputRef.current?.focus(), 150);
    }
  }, [isOpen]);

  // Preload speech synthesis voices
  useEffect(() => {
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      window.speechSynthesis.getVoices();
      window.speechSynthesis.onvoiceschanged = () => {
        window.speechSynthesis.getVoices();
      };
    }
  }, []);

  // Setup Web Speech API for voice search
  useEffect(() => {
    const SpeechRecognition =
      (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;

    if (SpeechRecognition) {
      const recognition = new SpeechRecognition();
      recognition.continuous = false;
      recognition.interimResults = false;
      recognition.lang = "en-IN";

      recognition.onresult = (event: any) => {
        const transcript = event.results[0][0].transcript;
        setInput(transcript);
        handleSend(transcript);
        setIsListening(false);
      };

      recognition.onerror = () => {
        setIsListening(false);
      };

      recognition.onend = () => {
        setIsListening(false);
      };

      recognitionRef.current = recognition;
    }
  }, []);

  // Converts ALL-CAPS words (like THOREXO, PARACETAMOL, MAFEN-SP) to Title Case
  // so TTS synthesizers pronounce them as complete, natural words rather than spelling out each letter
  const toSpokenTitleCase = (text: string): string => {
    if (!text) return "";
    return text.replace(/\b[A-Z0-9_-]{2,}\b/g, (match) => {
      // Retain standard system acronyms that should be pronounced or spelled
      const acronyms = ["GST", "MRP", "PO", "MR", "DCR", "HSN", "INR", "DL", "P&L", "FEFO", "FIFO", "B2B", "B2C", "SMS", "API", "ERP", "ID"];
      if (acronyms.includes(match)) {
        return match;
      }
      // If it contains hyphens e.g. MAFEN-SP or PAN-O-GAS -> split and title case each segment
      if (match.includes("-") || match.includes("_")) {
        return match
          .split(/[-_]/)
          .map((part) => (part.length <= 2 && !/[0-9]/.test(part) ? part.toUpperCase() : part.charAt(0).toUpperCase() + part.slice(1).toLowerCase()))
          .join(" ");
      }
      return match.charAt(0).toUpperCase() + match.slice(1).toLowerCase();
    });
  };

  const formatExpiryForSpeech = (expiry?: string, lang: "en" | "hi" = "en") => {
    if (!expiry) return "";
    const monthsEn = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
    const monthsHi = ["जनवरी", "फरवरी", "मार्च", "अप्रैल", "मई", "जून", "जुलाई", "अगस्त", "सितंबर", "अक्टूबर", "नवंबर", "दिसंबर"];

    const str = String(expiry).trim();
    const ymMatch = str.match(/^(\d{4})-(\d{2})$/);
    if (ymMatch) {
      const monthIdx = parseInt(ymMatch[2], 10) - 1;
      const monthName = lang === "hi" ? monthsHi[monthIdx] || ymMatch[2] : monthsEn[monthIdx] || ymMatch[2];
      return `${monthName} ${ymMatch[1]}`;
    }
    const myMatch = str.match(/^(\d{1,2})\/(\d{2,4})$/);
    if (myMatch) {
      const monthIdx = parseInt(myMatch[1], 10) - 1;
      const year = myMatch[2].length === 2 ? `20${myMatch[2]}` : myMatch[2];
      const monthName = lang === "hi" ? monthsHi[monthIdx] || myMatch[1] : monthsEn[monthIdx] || myMatch[1];
      return `${monthName} ${year}`;
    }
    return str;
  };

  const buildSpeechContent = (reply: string, cards: any[] = [], lang: "en" | "hi"): string => {
    let baseText = reply || "";

    if (cards && cards.length > 0) {
      const isHi = lang === "hi";
      const maxItemsToRead = 5;
      const cardSummaries: string[] = [];

      cards.slice(0, maxItemsToRead).forEach((c) => {
        if (!c || !c.data) return;
        const d = c.data;

        if (c.type === "product") {
          const name = toSpokenTitleCase(d.brandName || "दवा");
          const stock = d.totalStock !== undefined ? (isHi ? `कुल स्टॉक ${Number(d.totalStock).toLocaleString("en-IN")} यूनिट्स` : `stock ${Number(d.totalStock).toLocaleString("en-IN")} units`) : "";
          const mrp = d.mrpDisplay ? (isHi ? `एमआरपी ${d.mrpDisplay}` : `MRP ${d.mrpDisplay}`) : "";
          cardSummaries.push([name, stock, mrp].filter(Boolean).join(", "));
        } else if (c.type === "batch") {
          const name = toSpokenTitleCase(d.productName || "दवा");
          const batchNo = d.batchNo ? (isHi ? `बैच नंबर ${d.batchNo}` : `batch number ${d.batchNo}`) : "";
          const qty = d.availableQty !== undefined ? (isHi ? `उपलब्ध मात्रा ${Number(d.availableQty).toLocaleString("en-IN")} यूनिट्स` : `available ${Number(d.availableQty).toLocaleString("en-IN")} units`) : "";
          const exp = d.expiryDate ? (isHi ? `एक्सपायरी ${formatExpiryForSpeech(d.expiryDate, "hi")}` : `expiry ${formatExpiryForSpeech(d.expiryDate, "en")}`) : "";
          cardSummaries.push([name, batchNo, qty, exp].filter(Boolean).join(", "));
        } else if (c.type === "representative") {
          const name = toSpokenTitleCase(d.name || "प्रतिनिधि");
          const territory = d.assignedTerritory ? (isHi ? `क्षेत्र ${d.assignedTerritory}` : `territory ${d.assignedTerritory}`) : "";
          const target = d.monthlyTargetAmount ? (isHi ? `मासिक टारगेट ${Number(d.monthlyTargetAmount).toLocaleString("en-IN")} रुपये` : `target ${Number(d.monthlyTargetAmount).toLocaleString("en-IN")} rupees`) : "";
          const visits = d.visitsThisMonth !== undefined ? (isHi ? `इस महीने ${d.visitsThisMonth} फील्ड कॉल्स` : `${d.visitsThisMonth} field visits this month`) : "";
          cardSummaries.push([name, territory, target, visits].filter(Boolean).join(", "));
        } else if (c.type === "customer") {
          const name = toSpokenTitleCase(d.name || "ग्राहक");
          const phone = d.contacts?.[0]?.phone ? (isHi ? `संपर्क फोन ${d.contacts[0].phone}` : `phone ${d.contacts[0].phone}`) : "";
          cardSummaries.push([name, phone].filter(Boolean).join(", "));
        } else if (c.type === "supplier") {
          const name = toSpokenTitleCase(d.name || "सप्लायर");
          const phone = d.contacts?.[0]?.phone ? (isHi ? `संपर्क फोन ${d.contacts[0].phone}` : `phone ${d.contacts[0].phone}`) : "";
          cardSummaries.push([name, phone].filter(Boolean).join(", "));
        } else if (c.type === "sale") {
          const inv = d.invoiceNo ? (isHi ? `सेल्स इनवॉइस ${d.invoiceNo}` : `sales invoice ${d.invoiceNo}`) : "इनवॉइस";
          const cust = toSpokenTitleCase(d.customerName || "");
          const amt = d.netAmount ? (isHi ? `कुल राशि ${Number(d.netAmount).toLocaleString("en-IN")} रुपये` : `amount ${Number(d.netAmount).toLocaleString("en-IN")} rupees`) : "";
          cardSummaries.push([inv, cust, amt].filter(Boolean).join(", "));
        } else if (c.type === "purchase") {
          const po = d.poNumber ? (isHi ? `परचेज ऑर्डर ${d.poNumber}` : `purchase order ${d.poNumber}`) : "ऑर्डर";
          const supp = toSpokenTitleCase(d.supplierName || "");
          const amt = d.netAmount ? (isHi ? `कुल राशि ${Number(d.netAmount).toLocaleString("en-IN")} रुपये` : `amount ${Number(d.netAmount).toLocaleString("en-IN")} rupees`) : "";
          cardSummaries.push([po, supp, amt].filter(Boolean).join(", "));
        } else if (c.type === "ledger") {
          const party = toSpokenTitleCase(d.partyName || "पार्टी");
          const bal = d.balance !== undefined ? (isHi ? `कुल बकाया ${Number(d.balance).toLocaleString("en-IN")} रुपये ${d.balanceType === "Dr" ? "डेबिट" : "क्रेडिट"}` : `balance ${Number(d.balance).toLocaleString("en-IN")} rupees ${d.balanceType || ""}`) : "";
          cardSummaries.push([party, bal].filter(Boolean).join(", "));
        } else if (c.type === "warehouse") {
          cardSummaries.push(toSpokenTitleCase(d.name || "वेयरहाउस"));
        } else if (c.type === "audit") {
          cardSummaries.push(`${d.action || "एक्शन"}, यूजर ${d.userEmail || "अज्ञात"}`);
        } else if (c.type === "mr_leaderboard") {
          if (Array.isArray(d)) {
            d.slice(0, 3).forEach((rep: any, idx: number) => {
              const name = toSpokenTitleCase(rep.name || "MR");
              const rank = isHi ? `रैंक ${idx + 1}` : `rank ${idx + 1}`;
              const percent = rep.achievementPercent !== undefined ? `${rep.achievementPercent}%` : "";
              const ach = rep.achievedAmount !== undefined ? (isHi ? `बिक्री ${Number(rep.achievedAmount).toLocaleString("en-IN")} रुपये (${percent} टारगेट पूरा)` : `sales ${Number(rep.achievedAmount).toLocaleString("en-IN")} rupees (${percent} target)`) : "";
              cardSummaries.push([rank, name, ach].filter(Boolean).join(", "));
            });
          }
        } else if (c.type === "expiry_risk") {
          const prod = toSpokenTitleCase(d.productName || "दवा");
          const batch = d.batchNo ? (isHi ? `बैच ${d.batchNo}` : `batch ${d.batchNo}`) : "";
          const days = d.daysLeft !== undefined ? (isHi ? `${d.daysLeft} दिन शेष` : `${d.daysLeft} days left`) : "";
          const loss = d.potentialLoss ? (isHi ? `संभावित नुकसान ${Number(d.potentialLoss).toLocaleString("en-IN")} रुपये` : `potential loss ${Number(d.potentialLoss).toLocaleString("en-IN")} rupees`) : "";
          cardSummaries.push([prod, batch, days, loss].filter(Boolean).join(", "));
        } else if (c.type === "credit_risk") {
          const name = toSpokenTitleCase(d.name || "ग्राहक");
          const grade = d.grade ? (isHi ? `क्रेडिट ग्रेड ${d.grade}` : `credit grade ${d.grade}`) : "";
          const bal = d.balance !== undefined ? (isHi ? `बकाया ${Number(d.balance).toLocaleString("en-IN")} रुपये` : `balance ${Number(d.balance).toLocaleString("en-IN")} rupees`) : "";
          cardSummaries.push([name, grade, bal].filter(Boolean).join(", "));
        } else if (c.type === "bi_insights") {
          const title = toSpokenTitleCase(d.title || "");
          const m1 = d.metric1Value ? `${d.metric1Label || "Metric"}: ${d.metric1Value}` : "";
          cardSummaries.push([title, m1].filter(Boolean).join(", "));
        } else if (c.type === "summary") {
          const prods = d.products ? (isHi ? `कुल उत्पाद ${Number(d.products).toLocaleString("en-IN")}` : `${Number(d.products).toLocaleString("en-IN")} products`) : "";
          const units = d.totalStockUnits ? (isHi ? `कुल स्टॉक ${Number(d.totalStockUnits).toLocaleString("en-IN")} यूनिट्स` : `${Number(d.totalStockUnits).toLocaleString("en-IN")} stock units`) : "";
          const custs = d.customers ? (isHi ? `सक्रिय ग्राहक ${Number(d.customers).toLocaleString("en-IN")}` : `${Number(d.customers).toLocaleString("en-IN")} customers`) : "";
          const supps = d.suppliers ? (isHi ? `सप्लायर्स ${Number(d.suppliers).toLocaleString("en-IN")}` : `${Number(d.suppliers).toLocaleString("en-IN")} suppliers`) : "";
          cardSummaries.push([prods, units, custs, supps].filter(Boolean).join(", "));
        } else if (c.type === "analytics") {
          const rev = d.totalRevenue ? (isHi ? `कुल बिक्री ${Number(d.totalRevenue).toLocaleString("en-IN")} रुपये` : `total sales ${Number(d.totalRevenue).toLocaleString("en-IN")} rupees`) : "";
          const margin = d.grossMargin ? (isHi ? `सकल मुनाफा ${Number(d.grossMargin).toLocaleString("en-IN")} रुपये (${d.marginPercentage}%)` : `gross margin ${Number(d.grossMargin).toLocaleString("en-IN")} rupees (${d.marginPercentage}%)`) : "";
          const recv = d.customerReceivable ? (isHi ? `ग्राहक बकाया वसूली ${Number(d.customerReceivable).toLocaleString("en-IN")} रुपये` : `customer receivables ${Number(d.customerReceivable).toLocaleString("en-IN")} rupees`) : "";
          cardSummaries.push([rev, margin, recv].filter(Boolean).join(", "));
        } else if (c.type === "draft_invoice") {
          const cust = toSpokenTitleCase(d.customerInfo?.name || "ग्राहक");
          const amt = d.finalAmount ? (isHi ? `कुल ड्राफ्ट बिल ${Number(d.finalAmount).toLocaleString("en-IN")} रुपये` : `net draft bill ${Number(d.finalAmount).toLocaleString("en-IN")} rupees`) : "";
          const count = d.items?.length ? (isHi ? `${d.items.length} दवाएं जोड़ी गईं` : `${d.items.length} medicines added`) : "";
          cardSummaries.push([cust, amt, count].filter(Boolean).join(", "));
        }
      });

      if (cardSummaries.length > 0) {
        const itemPrefix = isHi ? "\n\nजिसमें मुख्य रिकॉर्ड्स हैं: " : "\n\nKey records include: ";
        const joined = cardSummaries.join(isHi ? "। " : ", ") + "।";
        const extraCount = cards.length - maxItemsToRead;
        const extraText = extraCount > 0 ? (isHi ? ` और ${extraCount} अन्य रिकॉर्ड्स सूची में हैं।` : ` and ${extraCount} more records in list.`) : "";
        baseText = `${baseText}${itemPrefix}${joined}${extraText}`;
      }
    }

    return baseText;
  };

  const sanitizeForSpeech = (rawText: string, lang: "en" | "hi"): string => {
    let t = toSpokenTitleCase(rawText);

    // Strip markdown links [text](url) -> text
    t = t.replace(/\[([^\]]+)\]\([^)]+\)/g, "$1");

    // Replace hyphens inside compound names with spaces so TTS reads words naturally without spelling letters
    t = t.replace(/([a-zA-Z0-9])-([a-zA-Z0-9])/g, "$1 $2");

    if (lang === "hi") {
      t = t
        .replace(/₹\s*([0-9,]+)/g, "$1 रुपये")
        .replace(/%\s*/g, " प्रतिशत ")
        .replace(/\bMRs?\b/gi, "मेडिकल रिप्रेजेंटेटिव")
        .replace(/\bDCR\b/gi, "डेली कॉल रिपोर्ट")
        .replace(/\bP&L\b/gi, "प्रॉफिट एंड लॉस")
        .replace(/\bPO\b/gi, "परचेज ऑर्डर")
        .replace(/\bGSTIN\b/gi, "जीएसटीआईएन")
        .replace(/\bGST\b/gi, "जीएसटी")
        .replace(/\bMRP\b/gi, "एमआरपी")
        .replace(/\bHSN\b/gi, "एचएसएन")
        .replace(/\bDL\b/gi, "ड्रग लाइसेंस")
        .replace(/\bUnits?\b/gi, "यूनिट्स")
        .replace(/\bInvoices?\b/gi, "इनवॉइस")
        .replace(/\bBatches?\b/gi, "बैच")
        .replace(/(\d+)\s*mg\b/gi, "$1 मिलीग्राम")
        .replace(/(\d+)\s*ml\b/gi, "$1 मिलीलीटर")
        .replace(/(\d+)\s*gm\b/gi, "$1 ग्राम")
        .replace(/\btab\b/gi, "टैबलेट")
        .replace(/\bcap\b/gi, "कैप्सूल")
        .replace(/\bDr\b/g, "डेबिट")
        .replace(/\bCr\b/g, "क्रेडिट");
    } else {
      t = t
        .replace(/₹\s*([0-9,]+)/g, "$1 rupees")
        .replace(/%\s*/g, " percent ")
        .replace(/\bMRs?\b/gi, "Medical Representative")
        .replace(/\bDCR\b/gi, "Daily Call Report")
        .replace(/\bP&L\b/gi, "Profit and Loss")
        .replace(/\bPO\b/gi, "Purchase Order")
        .replace(/\bDr\b/g, "Debit")
        .replace(/\bCr\b/g, "Credit");
    }

    return t
      .replace(/[*_~`#>\-•💊📦📊🚀🏆📍📞✅⚠️❌🎁🛡️🏢👔🎯💎💳ℹ️🌟🛑]/gu, " ")
      .replace(/[|()\[\]{}]/g, ", ")
      .replace(/:\s*/g, ", ")
      .replace(/\s+/g, " ")
      .trim();
  };

  const speakText = (text: string, cards: any[] = [], forced = false) => {
    if ((!isTtsEnabled && !forced) || typeof window === "undefined" || !("speechSynthesis" in window)) return;
    try {
      window.speechSynthesis.cancel();
      const fullContent = buildSpeechContent(text, cards, language);
      const clean = sanitizeForSpeech(fullContent, language);

      const utterance = new SpeechSynthesisUtterance(clean);
      utterance.lang = language === "hi" ? "hi-IN" : "en-IN";

      if (language === "hi") {
        const voices = window.speechSynthesis.getVoices();
        const hiVoice =
          voices.find((v) => v.lang === "hi-IN" || v.lang === "hi_IN" || v.lang === "hi") ||
          voices.find((v) => v.lang.toLowerCase().startsWith("hi")) ||
          voices.find(
            (v) =>
              v.name.toLowerCase().includes("hindi") ||
              v.name.toLowerCase().includes("swara") ||
              v.name.toLowerCase().includes("madhur") ||
              v.name.toLowerCase().includes("kalpana") ||
              v.name.toLowerCase().includes("hemant")
          );
        if (hiVoice) {
          utterance.voice = hiVoice;
        }
      }
      utterance.rate = speechRate || (language === "hi" ? 0.88 : 0.95);
      utterance.pitch = 1.0;

      utterance.onstart = () => {
        setIsSpeaking(true);
        setIsPaused(false);
      };
      utterance.onend = () => {
        setIsSpeaking(false);
        setIsPaused(false);
      };
      utterance.onerror = () => {
        setIsSpeaking(false);
        setIsPaused(false);
      };

      window.speechSynthesis.speak(utterance);
    } catch (e) {
      setIsSpeaking(false);
      setIsPaused(false);
    }
  };

  const pauseSpeech = () => {
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      if (window.speechSynthesis.speaking && !window.speechSynthesis.paused) {
        window.speechSynthesis.pause();
        setIsPaused(true);
      }
    }
  };

  const resumeSpeech = () => {
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      if (window.speechSynthesis.paused) {
        window.speechSynthesis.resume();
        setIsPaused(false);
      }
    }
  };

  const stopSpeech = () => {
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      window.speechSynthesis.cancel();
      setIsSpeaking(false);
      setIsPaused(false);
    }
  };

  const copyMessageText = (msgId: string, text: string, cards: any[] = []) => {
    const contentToCopy = buildSpeechContent(text, cards, language);
    navigator.clipboard.writeText(contentToCopy);
    setCopiedMsgId(msgId);
    setTimeout(() => setCopiedMsgId(null), 2000);
  };

  const toggleVoiceInput = () => {
    if (!recognitionRef.current) {
      alert("Voice recognition is not supported in this browser. Please use Chrome/Edge.");
      return;
    }
    recognitionRef.current.lang = language === "hi" ? "hi-IN" : "en-IN";
    if (isListening) {
      recognitionRef.current.stop();
      setIsListening(false);
    } else {
      try {
        recognitionRef.current.start();
        setIsListening(true);
      } catch (e) {
        setIsListening(false);
      }
    }
  };

  const handleSend = async (textToSend?: string) => {
    const query = (textToSend !== undefined ? textToSend : input).trim();
    if (!query || loading) return;

    // Save recent search
    setRecentSearches((prev) => {
      const updated = [query, ...prev.filter((q) => q.toLowerCase() !== query.toLowerCase())].slice(0, 5);
      try {
        localStorage.setItem("cbo_recent_searches", JSON.stringify(updated));
      } catch {}
      return updated;
    });

    const userMessage: ChatMessage = {
      id: `usr-${Date.now()}`,
      sender: "user",
      text: query,
      timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
    };

    setMessages((prev) => [...prev, userMessage]);
    setInput("");
    setLoading(true);

    try {
      const response = await axiosInstance.post("/assistant/chat", { query, language });
      const { reply, cards = [], suggestions = [] } = response.data;

      const botMessage: ChatMessage = {
        id: `bot-${Date.now()}`,
        sender: "bot",
        text: reply || "Here are the search results from the system:",
        cards,
        suggestions,
        timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
      };

      setMessages((prev) => [...prev, botMessage]);
      if (reply) {
        speakText(reply, cards);
      }
    } catch (err: any) {
      const errorMessage: ChatMessage = {
        id: `err-${Date.now()}`,
        sender: "bot",
        text: "⚠️ Sorry, I encountered an error searching the database. Please try again.",
        timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
      };
      setMessages((prev) => [...prev, errorMessage]);
    } finally {
      setLoading(false);
    }
  };

  const clearChat = () => {
    sessionStorage.removeItem("cbo_chat_history");
    setMessages([
      {
        id: "msg-welcome-new",
        sender: "bot",
        text: "✨ Conversation cleared. What would you like to search next?",
        timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
        suggestions: quickSuggestions,
      },
    ]);
  };

  // Helper to format expiry date as exact MM/YY (e.g. "11/27")
  const formatExpiry = (expiry?: string) => {
    if (!expiry) return "-";
    const str = String(expiry).trim();
    if (/^\d{1,2}\/\d{2,4}$/.test(str)) {
      return str;
    }
    const ymMatch = str.match(/^(\d{4})-(\d{2})$/);
    if (ymMatch) {
      const [, yyyy, mm] = ymMatch;
      return `${mm}/${yyyy.slice(-2)}`;
    }
    const ymdMatch = str.match(/^(\d{4})-(\d{2})-(\d{2})/);
    if (ymdMatch) {
      const [, yyyy, mm] = ymdMatch;
      return `${mm}/${yyyy.slice(-2)}`;
    }
    return str;
  };

  // Export conversation transcript
  const exportTranscript = () => {
    const textData = messages
      .map(
        (m) =>
          `[${m.timestamp}] ${m.sender === "user" ? "User" : "CBO Assistant"}:\n${m.text}\n`
      )
      .join("\n---\n\n");

    const blob = new Blob([textData], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `cbo-assistant-transcript-${new Date().toISOString().slice(0, 10)}.txt`;
    link.click();
    URL.revokeObjectURL(url);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  // Helper to render simple markdown-like bold text
  const renderFormattedText = (text: string) => {
    const lines = text.split("\n");
    return lines.map((line, idx) => {
      const parts = line.split(/(\*\*.*?\*\*)/g);
      return (
        <p key={idx} className={idx > 0 ? "mt-1.5" : ""}>
          {parts.map((part, pIdx) => {
            if (part.startsWith("**") && part.endsWith("**")) {
              return (
                <strong key={pIdx} className="font-semibold text-slate-900 dark:text-white">
                  {part.slice(2, -2)}
                </strong>
              );
            }
            if (part.startsWith("• ")) {
              return (
                <span key={pIdx} className="block pl-2 border-l-2 border-blue-500 my-1">
                  {part.slice(2)}
                </span>
              );
            }
            return part;
          })}
        </p>
      );
    });
  };

  return (
    <>
      {/* Slim Edge Tab if Floating Icon is Hidden */}
      {isFloatingHidden && !isOpen && (
        <button
          onClick={() => setIsOpen(true)}
          className="fixed right-0 bottom-24 z-[9999] px-1.5 py-2.5 bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-l-xl shadow-lg hover:px-2.5 transition-all cursor-pointer opacity-75 hover:opacity-100 flex items-center justify-center border-y border-l border-white/20"
          title="Open CBO AI Copilot (Ctrl+/)"
          aria-label="Open CBO AI Copilot"
        >
          <FaRobot size={15} />
        </button>
      )}

      {/* Floating Action Button (Draggable & Dismissible) */}
      {!isOpen && !isFloatingHidden && (
        <div
          style={
            position.x !== undefined && position.y !== undefined
              ? { left: `${position.x}px`, top: `${position.y}px` }
              : undefined
          }
          className={`${
            position.x !== undefined && position.y !== undefined
              ? "fixed z-[9999] pointer-events-none"
              : "fixed bottom-20 right-4 sm:bottom-24 sm:right-6 z-[9999] pointer-events-none"
          } flex items-center justify-end`}
        >
          <div className="relative group/bot pointer-events-auto">
            {/* Tooltip shown ONLY when directly hovering the robot button */}
            <div className="hidden sm:block absolute right-full top-1/2 -translate-y-1/2 mr-2.5 px-3 py-1.5 rounded-full bg-slate-900/95 dark:bg-slate-800 text-white text-xs font-semibold shadow-xl backdrop-blur-sm border border-slate-700/80 opacity-0 group-hover/bot:opacity-100 transition-all duration-200 pointer-events-none whitespace-nowrap translate-x-2 group-hover/bot:translate-x-0">
              <span className="flex items-center gap-1.5">
                <HiSparkles className="text-amber-400 animate-pulse" /> Ask CBO Assistant{" "}
                <kbd className="px-1.5 py-0.5 rounded bg-slate-800 text-[10px] text-slate-300 font-mono">Ctrl+/</kbd>
                <span className="text-[10px] text-slate-400 ml-1">• Drag to move</span>
              </span>
            </div>

            {/* Small hide/dismiss button on hover */}
            <button
              onClick={(e) => {
                e.stopPropagation();
                setIsFloatingHidden(true);
                try {
                  localStorage.setItem("cbo_bot_floating_hidden", "true");
                } catch {}
              }}
              className="absolute -top-1.5 -left-1.5 w-5 h-5 rounded-full bg-slate-800 text-white text-[10px] font-bold flex items-center justify-center opacity-0 group-hover/bot:opacity-100 transition-opacity shadow-md hover:bg-red-600 border border-white/40 cursor-pointer z-10"
              title="Hide floating icon (Access via top navbar or Ctrl+/)"
            >
              ✕
            </button>

            <button
              onMouseDown={(e) => handleStartDrag(e.clientX, e.clientY, e.currentTarget)}
              onTouchStart={(e) => handleStartDrag(e.touches[0].clientX, e.touches[0].clientY, e.currentTarget)}
              onClick={() => {
                if (!hasDraggedRef.current) {
                  setIsOpen(true);
                }
              }}
              className="w-11 h-11 sm:w-12 sm:h-12 rounded-full bg-gradient-to-r from-blue-600 via-indigo-600 to-blue-700 hover:from-blue-500 hover:to-indigo-600 text-white shadow-xl hover:shadow-2xl transition-transform hover:scale-105 active:scale-95 cursor-grab active:cursor-grabbing flex items-center justify-center border-2 border-white/30 dark:border-white/10"
              title="CBO Assistant (Drag to move or click to open)"
              aria-label="Open CBO Assistant"
            >
              <FaRobot size={20} className="text-white" />
              {/* Online pulse indicator */}
              <span className="absolute top-0 right-0 flex h-3 w-3">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-3 w-3 bg-emerald-500 border-2 border-white dark:border-slate-900"></span>
              </span>
            </button>
          </div>
        </div>
      )}

      {/* Floating Chat Modal / Mobile Native Drawer */}
      {isOpen && (
        <div
          className={`fixed z-[99999] transition-all duration-300 shadow-2xl flex flex-col overflow-hidden bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 ${
            isExpanded
              ? "inset-0 sm:inset-6 md:inset-10 rounded-none sm:rounded-2xl"
              : "inset-0 sm:inset-auto sm:bottom-5 sm:right-5 w-full sm:w-[460px] h-[100dvh] sm:h-[650px] sm:max-h-[calc(100dvh-2.5rem)] rounded-none sm:rounded-2xl"
          }`}
        >
          {/* Header */}
          <div className="px-3.5 py-2.5 bg-gradient-to-r from-blue-600 via-indigo-600 to-blue-700 text-white flex items-center justify-between shadow-sm shrink-0">
            <div className="flex items-center gap-2 min-w-0">
              <div className="p-1.5 bg-white/10 rounded-lg backdrop-blur-xs border border-white/20 shrink-0">
                <FaRobot size={16} className="text-white" />
              </div>
              <div className="min-w-0">
                <h3 className="text-xs sm:text-sm font-bold flex items-center gap-1 leading-tight truncate">
                  CBO Assistant
                  <HiSparkles className="text-amber-300 text-xs shrink-0" />
                </h3>
                <p className="text-[10px] text-blue-100/90 flex items-center gap-1 font-medium truncate">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 shrink-0"></span>
                  ERP AI Copilot
                </p>
              </div>
            </div>

            <div className="flex items-center gap-1 shrink-0">
              {/* Language Switcher */}
              <button
                type="button"
                onClick={() => setLanguage((prev) => (prev === "en" ? "hi" : "en"))}
                className="h-7 w-7 sm:h-8 sm:w-8 rounded-lg bg-white/15 hover:bg-white/25 text-white text-[11px] font-bold tracking-wider transition-all cursor-pointer border border-white/20 flex items-center justify-center shrink-0"
                title={language === "en" ? "Switch to Hindi (HI)" : "Switch to English (EN)"}
              >
                {language === "hi" ? "HI" : "EN"}
              </button>

              {/* Floating Button Toggle */}
              <button
                type="button"
                onClick={() => {
                  const next = !isFloatingHidden;
                  setIsFloatingHidden(next);
                  try {
                    localStorage.setItem("cbo_bot_floating_hidden", String(next));
                  } catch {}
                }}
                className={`hidden md:flex h-7 px-2 rounded-lg text-[10px] font-bold tracking-tight transition-all cursor-pointer border items-center gap-1 shrink-0 ${
                  isFloatingHidden
                    ? "bg-amber-400/25 text-amber-200 border-amber-300/40 hover:bg-amber-400/35"
                    : "bg-white/10 text-blue-100 border-white/15 hover:bg-white/20"
                }`}
                title={isFloatingHidden ? "Show floating robot button on screen" : "Hide floating robot button from screen"}
              >
                {isFloatingHidden ? "Show Icon" : "Hide Icon"}
              </button>

              {/* Text-to-Speech Audio Toggle */}
              <button
                type="button"
                onClick={() => {
                  setIsTtsEnabled((prev) => {
                    if (prev && typeof window !== "undefined" && "speechSynthesis" in window) {
                      window.speechSynthesis.cancel();
                    }
                    return !prev;
                  });
                }}
                className={`h-7 w-7 sm:h-8 sm:w-8 rounded-lg transition-colors cursor-pointer flex items-center justify-center shrink-0 ${
                  isTtsEnabled ? "text-amber-300 bg-white/25" : "text-blue-100 hover:text-white hover:bg-white/10"
                }`}
                title={isTtsEnabled ? "Voice Output: ON (Click to Mute)" : "Voice Output: OFF (Click to Speak Answers)"}
              >
                {isTtsEnabled ? <FaVolumeUp size={12} /> : <FaVolumeMute size={12} />}
              </button>

              <button
                onClick={exportTranscript}
                className="h-7 w-7 sm:h-8 sm:w-8 rounded-lg text-blue-100 hover:text-white hover:bg-white/10 transition-colors cursor-pointer flex items-center justify-center shrink-0"
                title="Export / Download Chat Transcript"
              >
                {copied ? <FaCheckCircle size={12} className="text-emerald-300" /> : <FaDownload size={12} />}
              </button>
              <button
                onClick={clearChat}
                className="h-7 w-7 sm:h-8 sm:w-8 rounded-lg text-blue-100 hover:text-white hover:bg-white/10 transition-colors cursor-pointer flex items-center justify-center shrink-0"
                title="Clear Chat History"
              >
                <FaTrashAlt size={12} />
              </button>
              <button
                onClick={() => setIsExpanded((prev) => !prev)}
                className="hidden sm:flex h-8 w-8 rounded-lg text-blue-100 hover:text-white hover:bg-white/10 transition-colors cursor-pointer items-center justify-center shrink-0"
                title={isExpanded ? "Restore Size" : "Full Screen"}
              >
                {isExpanded ? <FaCompress size={12} /> : <FaExpand size={12} />}
              </button>
              <button
                onClick={() => setIsOpen(false)}
                className="h-7 w-7 sm:h-8 sm:w-8 rounded-lg text-blue-100 hover:text-white hover:bg-white/10 transition-colors cursor-pointer flex items-center justify-center shrink-0 ml-0.5"
                title="Close Assistant"
              >
                <FaTimes size={14} />
              </button>
            </div>
          </div>

          {/* Quick ERP Action Launchers Bar */}
          <div className="px-3 py-1.5 bg-slate-100/80 dark:bg-slate-800/80 border-b border-slate-200 dark:border-slate-700/60 flex items-center gap-1.5 overflow-x-auto scrollbar-none shrink-0 text-[10px]">
            <button
              onClick={() => {
                setIsOpen(false);
                navigate("/sales-invoice");
              }}
              className="px-2 py-0.5 rounded-full bg-blue-50 text-blue-700 dark:bg-blue-950 dark:text-cyan-300 font-semibold border border-blue-200 dark:border-blue-800 flex items-center gap-1 whitespace-nowrap hover:bg-blue-100 cursor-pointer shrink-0"
            >
              <FaPlus size={8} /> New Sale
            </button>
            <button
              onClick={() => {
                setIsOpen(false);
                navigate("/purchase-invoice");
              }}
              className="px-2 py-0.5 rounded-full bg-amber-50 text-amber-700 dark:bg-amber-950 dark:text-amber-300 font-semibold border border-amber-200 dark:border-amber-800 flex items-center gap-1 whitespace-nowrap hover:bg-amber-100 cursor-pointer shrink-0"
            >
              <FaPlus size={8} /> New PO
            </button>
            <button
              onClick={() => {
                setIsOpen(false);
                navigate("/purchase-entry");
              }}
              className="px-2 py-0.5 rounded-full bg-indigo-50 text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300 font-semibold border border-indigo-200 dark:border-indigo-800 flex items-center gap-1 whitespace-nowrap hover:bg-indigo-100 cursor-pointer shrink-0"
            >
              <FaBoxes size={9} /> Stock Inward
            </button>
            <button
              onClick={() => {
                setIsOpen(false);
                navigate("/reports");
              }}
              className="px-2 py-0.5 rounded-full bg-purple-50 text-purple-700 dark:bg-purple-950 dark:text-purple-300 font-semibold border border-purple-200 dark:border-purple-800 flex items-center gap-1 whitespace-nowrap hover:bg-purple-100 cursor-pointer shrink-0"
            >
              <FaChartLine size={9} /> Executive Reports
            </button>
          </div>

          {/* Messages Area */}
          <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-slate-50/70 dark:bg-slate-950/40">
            {messages.map((msg) => (
              <div
                key={msg.id}
                className={`flex flex-col ${msg.sender === "user" ? "items-end" : "items-start"}`}
              >
                <div
                  className={`max-w-[90%] sm:max-w-[85%] rounded-2xl px-3.5 py-2.5 text-xs sm:text-[13px] leading-relaxed shadow-2xs ${
                    msg.sender === "user"
                      ? "bg-blue-600 text-white rounded-br-xs"
                      : "bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-100 border border-slate-200 dark:border-slate-700/80 rounded-bl-xs"
                  }`}
                >
                  {renderFormattedText(msg.text)}

                  {/* Interactive Cards Container */}
                  {msg.cards && msg.cards.length > 0 && (
                    <div className="mt-3 space-y-2.5 pt-2 border-t border-slate-100 dark:border-slate-700/60">
                      {msg.cards.map((card, cIdx) => (
                        <div key={cIdx}>
                          {/* DRAFT INVOICE COPILOT CARD */}
                          {card.type === "draft_invoice" && (
                            <div className="p-3.5 bg-gradient-to-br from-blue-50 to-indigo-50/80 dark:from-slate-900 dark:to-indigo-950/60 rounded-2xl border-2 border-blue-400 dark:border-blue-700 shadow-md">
                              <div className="flex items-center justify-between pb-2 border-b border-blue-200 dark:border-blue-800">
                                <span className="text-xs font-bold flex items-center gap-1.5 text-blue-700 dark:text-cyan-300">
                                  <HiSparkles className="text-amber-400 animate-pulse" /> Voice-to-Invoice Draft
                                </span>
                                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-blue-600 text-white shadow-2xs">
                                  FEFO In-Stock
                                </span>
                              </div>

                              {/* GSTIN Scenario Switcher */}
                              <div className="mt-2 p-1.5 bg-white dark:bg-slate-800 rounded-xl border border-blue-200/80 dark:border-blue-800/60 flex items-center justify-between gap-1">
                                <span className="text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase ml-1">
                                  Mode:
                                </span>
                                <div className="flex items-center gap-1">
                                  <button
                                    type="button"
                                    onClick={() => {
                                      card.data.scenario = "A";
                                      setMessages([...messages]);
                                    }}
                                    className={`px-2 py-0.5 rounded-lg text-[10px] font-bold transition-all cursor-pointer ${
                                      card.data.scenario === "A"
                                        ? "bg-emerald-600 text-white shadow-2xs"
                                        : "bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-200"
                                    }`}
                                  >
                                    With GSTIN (A)
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => {
                                      card.data.scenario = "B";
                                      setMessages([...messages]);
                                    }}
                                    className={`px-2 py-0.5 rounded-lg text-[10px] font-bold transition-all cursor-pointer ${
                                      card.data.scenario === "B"
                                        ? "bg-emerald-600 text-white shadow-2xs"
                                        : "bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-200"
                                    }`}
                                  >
                                    Without GSTIN (B)
                                  </button>
                                </div>
                              </div>

                              <div className="mt-2.5 flex items-start justify-between gap-2">
                                <div>
                                  <h4 className="font-bold text-slate-900 dark:text-white text-xs flex items-center gap-1">
                                    <FaUsers className="text-emerald-500" /> {card.data.customerInfo.name}
                                  </h4>
                                  <span className="text-[10px] text-slate-500 dark:text-slate-400 block mt-0.5">
                                    {card.data.customerInfo.gstin
                                      ? `GSTIN: ${card.data.customerInfo.gstin}`
                                      : "No GSTIN Registered"}
                                  </span>
                                </div>
                                <div className="text-right">
                                  <span className="text-[10px] text-slate-400 block uppercase font-bold">Net Payable</span>
                                  <span className="font-bold text-sm text-blue-600 dark:text-cyan-400">
                                    ₹{Number(card.data.finalAmount || 0).toLocaleString("en-IN")}
                                  </span>
                                </div>
                              </div>

                              {/* Allocated Items List */}
                              <div className="mt-2.5 pt-2 border-t border-blue-200/60 dark:border-blue-800/60 space-y-1.5">
                                <span className="text-[10px] uppercase font-bold text-slate-500 dark:text-slate-400 block">
                                  In-Stock Medicines ({card.data.items.length})
                                </span>
                                <div className="space-y-1 max-h-32 overflow-y-auto pr-1">
                                  {card.data.items.map((it: any, itIdx: number) => (
                                    <div key={itIdx} className="flex items-center justify-between text-[11px] bg-white dark:bg-slate-800 px-2 py-1.5 rounded-lg border border-blue-100 dark:border-slate-700">
                                      <div>
                                        <span className="font-semibold text-slate-800 dark:text-slate-200 block truncate max-w-[170px]">
                                          💊 {it.name} ({it.packSize})
                                        </span>
                                        <span className="text-[9px] text-slate-400 font-mono">
                                          Batch: {it.batchNumber} • Exp: {formatExpiry(it.expiryDate)}
                                        </span>
                                      </div>
                                      <div className="text-right">
                                        <span className="font-bold text-blue-600 dark:text-cyan-400 block">
                                          {it.quantity} × ₹{it.sellPrice}
                                        </span>
                                        <span className="text-[9px] text-slate-400">
                                          Total: ₹{it.totalPrice}
                                        </span>
                                      </div>
                                    </div>
                                  ))}
                                </div>
                              </div>

                              {/* Skipped Out of Stock Items */}
                              {card.data.skippedItems && card.data.skippedItems.length > 0 && (
                                <div className="mt-2 p-1.5 rounded-lg bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-900/60 text-[10px] text-amber-800 dark:text-amber-300">
                                  <span className="font-bold block">⚠️ Skipped (Out of Stock):</span>
                                  {card.data.skippedItems.map((sk: any, sIdx: number) => (
                                    <div key={sIdx}>
                                      • {sk.name} ({sk.requestedQty} requested) — {sk.reason}
                                    </div>
                                  ))}
                                </div>
                              )}

                              <div className="mt-3 pt-2 border-t border-blue-200/60 dark:border-blue-800/60 flex items-center justify-between">
                                <span className="text-[10px] text-slate-500 dark:text-slate-400">
                                  GST: ₹{Number(card.data.taxAmount || 0).toLocaleString("en-IN")}
                                </span>
                                <button
                                  onClick={() => {
                                    sessionStorage.setItem("cbo_draft_invoice", JSON.stringify(card.data));
                                    setIsOpen(false);
                                    navigate("/sales-invoice");
                                  }}
                                  className="px-3 py-1.5 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white font-bold text-xs shadow-md flex items-center gap-1.5 cursor-pointer hover:scale-105 active:scale-95 transition-all"
                                >
                                  🚀 Open & Confirm Invoice <FaExternalLinkAlt size={10} />
                                </button>
                              </div>
                            </div>
                          )}

                          {/* PREDICTIVE EXPIRY LOSS CARD */}
                          {card.type === "expiry_risk" && (
                            <div className="p-3 bg-slate-50 dark:bg-slate-900/90 rounded-xl border border-rose-200 dark:border-rose-900/50 shadow-2xs hover:border-rose-400 transition-all">
                              <div className="flex items-start justify-between gap-2">
                                <div>
                                  <h4 className="font-bold text-slate-900 dark:text-white flex items-center gap-1.5 text-xs">
                                    <FaBoxes className="text-rose-500" /> Batch: {card.data.batchNo}
                                  </h4>
                                  <p className="text-[11px] font-semibold text-slate-700 dark:text-slate-200 mt-0.5">
                                    {card.data.productName} ({card.data.packSize})
                                  </p>
                                </div>
                                <span
                                  className={`px-2 py-0.5 rounded-full text-[9px] font-bold uppercase shrink-0 ${
                                    card.data.riskLevel.includes("CRITICAL") || card.data.riskLevel === "EXPIRED"
                                      ? "bg-rose-100 text-rose-700 dark:bg-rose-950 dark:text-rose-300"
                                      : "bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300"
                                  }`}
                                >
                                  {card.data.riskLevel}
                                </span>
                              </div>

                              <div className="grid grid-cols-3 gap-2 mt-2 pt-2 border-t border-slate-200/60 dark:border-slate-800 text-[10px]">
                                <div>
                                  <span className="text-slate-400 block uppercase font-bold">At-Risk Qty</span>
                                  <span className="font-bold text-rose-600 dark:text-rose-400">{card.data.atRiskQty} / {card.data.availableQty}</span>
                                </div>
                                <div>
                                  <span className="text-slate-400 block uppercase font-bold">Days Left</span>
                                  <span className="font-semibold text-slate-800 dark:text-slate-200">{card.data.daysLeft}d ({formatExpiry(card.data.expiryDate)})</span>
                                </div>
                                <div>
                                  <span className="text-slate-400 block uppercase font-bold">Projected Loss</span>
                                  <span className="font-bold text-rose-600 dark:text-rose-400">₹{Number(card.data.potentialLoss || 0).toLocaleString("en-IN")}</span>
                                </div>
                              </div>

                              <div className="mt-2 p-1.5 rounded-lg bg-rose-50/80 dark:bg-rose-950/30 border border-rose-200/60 dark:border-rose-900/40 text-[10px] text-slate-700 dark:text-slate-300 flex items-start gap-1.5">
                                <span>💡</span>
                                <span>{card.data.actionRecommendation}</span>
                              </div>

                              <div className="mt-2 flex items-center justify-between pt-1 border-t border-slate-200/60 dark:border-slate-800">
                                <span className="text-[10px] text-slate-400">Velocity: {card.data.dailyVelocity} units/day</span>
                                <button
                                  onClick={() => {
                                    setIsOpen(false);
                                    navigate("/batches");
                                  }}
                                  className="text-[11px] font-bold text-rose-600 dark:text-rose-400 hover:underline flex items-center gap-1 cursor-pointer"
                                >
                                  Manage Batch <FaExternalLinkAlt size={9} />
                                </button>
                              </div>
                            </div>
                          )}

                          {/* CUSTOMER CREDIT HEALTH SCORE CARD */}
                          {card.type === "credit_risk" && (
                            <div className="p-3 bg-slate-50 dark:bg-slate-900/90 rounded-xl border border-slate-200 dark:border-slate-700 shadow-2xs hover:border-blue-400 transition-all">
                              <div className="flex items-start justify-between gap-2">
                                <div>
                                  <h4 className="font-bold text-slate-900 dark:text-white flex items-center gap-1.5 text-xs">
                                    <FaUsers className="text-blue-500" /> {card.data.name}
                                  </h4>
                                  <span className="text-[10px] font-mono text-slate-400">{card.data.gstin}</span>
                                </div>
                                <div className="text-right">
                                  <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase inline-block ${
                                    card.data.riskColor === "emerald"
                                      ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300"
                                      : card.data.riskColor === "amber"
                                      ? "bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300"
                                      : "bg-rose-100 text-rose-700 dark:bg-rose-950 dark:text-rose-300"
                                  }`}>
                                    Grade: {card.data.grade}
                                  </span>
                                  <span className="text-[10px] text-slate-400 block mt-0.5">Score: {card.data.score}/100</span>
                                </div>
                              </div>

                              <div className="grid grid-cols-3 gap-2 mt-2 pt-2 border-t border-slate-200/60 dark:border-slate-800 text-[10px]">
                                <div>
                                  <span className="text-slate-400 block uppercase font-bold">Outstanding</span>
                                  <span className="font-bold text-rose-600 dark:text-rose-400">₹{Number(card.data.balance || 0).toLocaleString("en-IN")}</span>
                                </div>
                                <div>
                                  <span className="text-slate-400 block uppercase font-bold">Total Billed</span>
                                  <span className="font-semibold text-slate-800 dark:text-slate-200">₹{Number(card.data.totalBilled || 0).toLocaleString("en-IN")}</span>
                                </div>
                                <div>
                                  <span className="text-slate-400 block uppercase font-bold">Recovery</span>
                                  <span className="font-bold text-emerald-600 dark:text-emerald-400">{card.data.recoveryRate}</span>
                                </div>
                              </div>

                              <div className="mt-2 p-1.5 rounded-lg bg-blue-50/80 dark:bg-blue-950/30 border border-blue-200/60 dark:border-blue-900/40 text-[10px] text-slate-700 dark:text-slate-300">
                                {card.data.recommendation}
                              </div>

                              <div className="mt-2 flex items-center justify-between pt-1 border-t border-slate-200/60 dark:border-slate-800">
                                <span className="text-[10px] text-slate-400">{card.data.transactionsCount} transactions</span>
                                <button
                                  onClick={() => {
                                    setIsOpen(false);
                                    navigate(card.data.id ? `/ledger/${card.data.id}` : "/ledger");
                                  }}
                                  className="text-[11px] font-bold text-blue-600 dark:text-cyan-400 hover:underline flex items-center gap-1 cursor-pointer"
                                >
                                  Statement & Actions <FaExternalLinkAlt size={9} />
                                </button>
                              </div>
                            </div>
                          )}

                          {/* BI INSIGHTS & PROFITABILITY CARD */}
                          {card.type === "bi_insights" && (
                            <div className="p-3 bg-slate-50 dark:bg-slate-900/90 rounded-xl border border-slate-200 dark:border-slate-700 shadow-2xs hover:border-indigo-400 transition-all">
                              <div className="flex items-start justify-between gap-2">
                                <div>
                                  <h4 className="font-bold text-slate-900 dark:text-white flex items-center gap-1.5 text-xs">
                                    <HiSparkles className="text-indigo-500" /> {card.data.title}
                                  </h4>
                                  <p className="text-[10px] text-slate-500 dark:text-slate-400 mt-0.5">{card.data.subtitle}</p>
                                </div>
                                <span className={`px-2 py-0.5 rounded-full text-[9px] font-bold uppercase shrink-0 ${
                                  card.data.badgeType === "success"
                                    ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300"
                                    : "bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300"
                                }`}>
                                  {card.data.badge}
                                </span>
                              </div>

                              <div className="grid grid-cols-2 gap-2 mt-2 pt-2 border-t border-slate-200/60 dark:border-slate-800 text-[10px]">
                                <div className="p-1.5 rounded bg-white dark:bg-slate-800 border border-slate-200/60 dark:border-slate-700">
                                  <span className="text-slate-400 block uppercase font-bold">{card.data.metric1Label}</span>
                                  <span className="font-bold text-xs text-indigo-600 dark:text-cyan-400">{card.data.metric1Value}</span>
                                </div>
                                <div className="p-1.5 rounded bg-white dark:bg-slate-800 border border-slate-200/60 dark:border-slate-700">
                                  <span className="text-slate-400 block uppercase font-bold">{card.data.metric2Label}</span>
                                  <span className="font-bold text-xs text-slate-800 dark:text-slate-200">{card.data.metric2Value}</span>
                                </div>
                              </div>

                              <div className="mt-2 text-[10px] text-slate-600 dark:text-slate-300 bg-slate-100 dark:bg-slate-800/80 p-1.5 rounded">
                                {card.data.recommendation}
                              </div>

                              <div className="mt-2 flex justify-end pt-1">
                                <button
                                  onClick={() => {
                                    setIsOpen(false);
                                    navigate("/reports");
                                  }}
                                  className="text-[11px] font-bold text-indigo-600 dark:text-indigo-400 hover:underline flex items-center gap-1 cursor-pointer"
                                >
                                  View Executive Reports <FaExternalLinkAlt size={9} />
                                </button>
                              </div>
                            </div>
                          )}

                          {/* MR PERFORMANCE LEADERBOARD CARD */}
                          {card.type === "mr_leaderboard" && (
                            <div className="p-3.5 bg-gradient-to-br from-indigo-50 to-purple-50/80 dark:from-slate-900 dark:to-indigo-950/60 rounded-2xl border-2 border-indigo-400 dark:border-indigo-700 shadow-md">
                              <div className="flex items-center justify-between pb-2 border-b border-indigo-200 dark:border-indigo-800">
                                <span className="text-xs font-bold flex items-center gap-1.5 text-indigo-800 dark:text-cyan-300">
                                  <FaTrophy className="text-amber-400" /> MR Sales Leaderboard
                                </span>
                                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-indigo-600 text-white shadow-2xs">
                                  Live Ranking
                                </span>
                              </div>

                              <div className="mt-2.5 space-y-2 max-h-48 overflow-y-auto pr-1">
                                {card.data.map((mr: any, mrIdx: number) => (
                                  <div
                                    key={mrIdx}
                                    className="p-2 bg-white dark:bg-slate-800 rounded-xl border border-indigo-100 dark:border-slate-700 shadow-2xs flex items-center justify-between gap-2"
                                  >
                                    <div className="flex items-center gap-2">
                                      <span className={`w-5 h-5 rounded-full flex items-center justify-center font-bold text-[10px] ${
                                        mrIdx === 0 ? "bg-amber-400 text-slate-900 shadow-xs" : "bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-300"
                                      }`}>
                                        {mrIdx + 1}
                                      </span>
                                      <div>
                                        <span className="font-bold text-slate-900 dark:text-white text-xs block">
                                          {mr.name}
                                        </span>
                                        <span className="text-[9px] text-slate-400">
                                          📍 {mr.headquarters} • {mr.totalVisits} visits
                                        </span>
                                      </div>
                                    </div>

                                    <div className="text-right">
                                      <span className="font-bold text-xs text-emerald-600 dark:text-emerald-400 block">
                                        ₹{Number(mr.achievedAmount || 0).toLocaleString("en-IN")}
                                      </span>
                                      <span className="text-[9px] font-semibold text-slate-400">
                                        {mr.achievementPercent}% of ₹{Number(mr.targetAmount || 0).toLocaleString("en-IN")}
                                      </span>
                                    </div>
                                  </div>
                                ))}
                              </div>

                              <div className="mt-2.5 pt-2 border-t border-indigo-200/60 dark:border-indigo-800/60 flex items-center justify-between">
                                <span className="text-[10px] text-slate-500 dark:text-slate-400">
                                  DCR Calls & Commissions
                                </span>
                                <button
                                  onClick={() => {
                                    setIsOpen(false);
                                    navigate("/mr-tracking");
                                  }}
                                  className="px-2.5 py-1 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-[11px] shadow-xs flex items-center gap-1 cursor-pointer transition-all"
                                >
                                  Open Field Force <FaExternalLinkAlt size={9} />
                                </button>
                              </div>
                            </div>
                          )}

                          {/* FINANCIAL & P&L ANALYTICS CARD */}
                          {card.type === "analytics" && (
                            <div className="p-3 bg-gradient-to-br from-slate-900 to-indigo-950 text-white rounded-xl border border-indigo-800/60 shadow-md">
                              <div className="flex items-center justify-between pb-2 border-b border-indigo-800/60">
                                <span className="text-xs font-bold flex items-center gap-1.5 text-cyan-300">
                                  <FaChartLine /> P&L & Financial Metrics
                                </span>
                                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                                  {card.data.marginPercent} Margin
                                </span>
                              </div>

                              <div className="grid grid-cols-2 gap-2 mt-2.5">
                                <div className="p-2 rounded-lg bg-white/5 border border-white/10">
                                  <span className="text-[10px] text-slate-400 block uppercase font-bold">Total Sales</span>
                                  <span className="text-xs font-bold text-emerald-400">₹{Number(card.data.salesRevenue || 0).toLocaleString("en-IN")}</span>
                                  <span className="text-[9px] text-slate-400 block">{card.data.salesCount} Invoices</span>
                                </div>
                                <div className="p-2 rounded-lg bg-white/5 border border-white/10">
                                  <span className="text-[10px] text-slate-400 block uppercase font-bold">Total Purchases</span>
                                  <span className="text-xs font-bold text-amber-400">₹{Number(card.data.purchaseCost || 0).toLocaleString("en-IN")}</span>
                                  <span className="text-[9px] text-slate-400 block">{card.data.purchaseCount} POs</span>
                                </div>
                                <div className="p-2 rounded-lg bg-white/5 border border-white/10">
                                  <span className="text-[10px] text-slate-400 block uppercase font-bold">Customer Dues</span>
                                  <span className="text-xs font-bold text-cyan-300">₹{Number(card.data.receivables || 0).toLocaleString("en-IN")}</span>
                                </div>
                                <div className="p-2 rounded-lg bg-white/5 border border-white/10">
                                  <span className="text-[10px] text-slate-400 block uppercase font-bold">Supplier Dues</span>
                                  <span className="text-xs font-bold text-rose-400">₹{Number(card.data.payables || 0).toLocaleString("en-IN")}</span>
                                </div>
                              </div>

                              <div className="mt-2.5 pt-2 border-t border-indigo-800/60 flex items-center justify-between">
                                <span className="text-[10px] text-indigo-200 font-semibold">Gross Operating Margin: ₹{Number(card.data.grossMargin || 0).toLocaleString("en-IN")}</span>
                                <button
                                  onClick={() => {
                                    setIsOpen(false);
                                    navigate("/reports");
                                  }}
                                  className="text-[11px] font-bold text-cyan-300 hover:underline flex items-center gap-1 cursor-pointer"
                                >
                                  Open Reports <FaExternalLinkAlt size={9} />
                                </button>
                              </div>
                            </div>
                          )}

                          {/* AUDIT LOG CARD */}
                          {card.type === "audit" && (
                            <div className="p-2.5 bg-slate-50 dark:bg-slate-900/90 rounded-xl border border-slate-200 dark:border-slate-700 shadow-2xs hover:border-slate-400 transition-all text-[11px]">
                              <div className="flex items-start justify-between gap-2">
                                <div>
                                  <span className="font-mono font-bold text-slate-900 dark:text-white flex items-center gap-1.5 text-xs">
                                    <FaShieldAlt className="text-blue-500" /> {card.data.action}
                                  </span>
                                  <p className="text-[10px] text-slate-500 dark:text-slate-400 mt-0.5">
                                    User: <strong className="text-slate-700 dark:text-slate-300">{card.data.userEmail}</strong> ({card.data.userRole})
                                  </p>
                                </div>
                                <span className={`px-2 py-0.5 rounded text-[9px] font-bold uppercase ${
                                  card.data.status === "SUCCESS"
                                    ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300"
                                    : "bg-rose-100 text-rose-700 dark:bg-rose-950 dark:text-rose-300"
                                }`}>
                                  {card.data.status}
                                </span>
                              </div>
                              <div className="mt-1.5 flex items-center justify-between text-[10px] text-slate-400 pt-1.5 border-t border-slate-200/60 dark:border-slate-800">
                                <span>{card.data.createdAt ? new Date(card.data.createdAt).toLocaleString("en-IN") : "-"}</span>
                                <button
                                  onClick={() => {
                                    setIsOpen(false);
                                    navigate("/audit-logs");
                                  }}
                                  className="text-[10px] font-bold text-blue-600 dark:text-cyan-400 hover:underline flex items-center gap-1 cursor-pointer"
                                >
                                  View Audit Logs <FaExternalLinkAlt size={8} />
                                </button>
                              </div>
                            </div>
                          )}

                          {/* WAREHOUSE CARD */}
                          {card.type === "warehouse" && (
                            <div className="p-3 bg-slate-50 dark:bg-slate-900/90 rounded-xl border border-slate-200 dark:border-slate-700 shadow-2xs hover:border-cyan-400 transition-all">
                              <div className="flex items-start justify-between gap-2">
                                <h4 className="font-bold text-slate-900 dark:text-white flex items-center gap-1.5 text-xs">
                                  <FaWarehouse className="text-cyan-500" /> {card.data.name}
                                </h4>
                                <span className="px-2 py-0.5 rounded text-[10px] font-mono bg-cyan-50 dark:bg-cyan-950 text-cyan-700 dark:text-cyan-300">
                                  {card.data.gstin}
                                </span>
                              </div>
                              <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1 line-clamp-1">
                                📍 {card.data.address} ({card.data.pincode})
                              </p>
                              <div className="grid grid-cols-2 gap-2 mt-2 pt-2 border-t border-slate-200/60 dark:border-slate-800 text-[10px] text-slate-600 dark:text-slate-300">
                                <span>DL No 1: <strong>{card.data.dlNo1 || "-"}</strong></span>
                                <span>DL No 2: <strong>{card.data.dlNo2 || "-"}</strong></span>
                              </div>
                              <div className="mt-2 flex justify-end pt-1">
                                <button
                                  onClick={() => {
                                    setIsOpen(false);
                                    navigate("/warehouses");
                                  }}
                                  className="text-[11px] font-bold text-cyan-600 dark:text-cyan-400 hover:underline flex items-center gap-1 cursor-pointer"
                                >
                                  Open in Warehouses <FaExternalLinkAlt size={9} />
                                </button>
                              </div>
                            </div>
                          )}

                          {/* REPRESENTATIVE (MR) CARD */}
                          {card.type === "representative" && (
                            <div className="p-3 bg-slate-50 dark:bg-slate-900/90 rounded-xl border border-slate-200 dark:border-slate-700 shadow-2xs hover:border-blue-400 transition-all text-xs">
                              <div className="flex items-start justify-between gap-2">
                                <div>
                                  <h4 className="font-bold text-slate-900 dark:text-white flex items-center gap-1.5 text-xs">
                                    <FaUserTie className="text-blue-500" /> {card.data.name}
                                  </h4>
                                  <span className="text-[10px] text-slate-400 font-mono">
                                    {card.data.empCode} • 📞 {card.data.phone}
                                  </span>
                                </div>
                                <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold shrink-0 ${
                                  card.data.isActive
                                    ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300"
                                    : "bg-rose-100 text-rose-700 dark:bg-rose-950 dark:text-rose-300"
                                }`}>
                                  {card.data.isActive ? "Active" : "Inactive"}
                                </span>
                              </div>

                              <p className="text-[11px] text-slate-600 dark:text-slate-300 mt-1">
                                📍 Territory: <strong>{card.data.assignedTerritory}</strong> ({card.data.warehouseName})
                              </p>

                              <div className="grid grid-cols-3 gap-2 mt-2 pt-2 border-t border-slate-200/60 dark:border-slate-800 text-[11px]">
                                <div>
                                  <span className="text-slate-400 block text-[10px] uppercase font-bold">Target</span>
                                  <span className="font-bold text-slate-900 dark:text-slate-100">
                                    ₹{Number(card.data.monthlyTargetAmount || 0).toLocaleString("en-IN")}
                                  </span>
                                </div>
                                <div>
                                  <span className="text-slate-400 block text-[10px] uppercase font-bold">Commission</span>
                                  <span className="font-bold text-blue-600 dark:text-cyan-400">
                                    {card.data.commissionPercent}%
                                  </span>
                                </div>
                                <div>
                                  <span className="text-slate-400 block text-[10px] uppercase font-bold">Visits / Mo</span>
                                  <span className="font-bold text-emerald-600 dark:text-emerald-400">
                                    {card.data.visitsThisMonth || 0} DCRs
                                  </span>
                                </div>
                              </div>

                              {card.data.achievedAmount > 0 && (
                                <div className="mt-2 text-[10px] bg-blue-50 dark:bg-blue-950/40 p-1.5 rounded text-blue-700 dark:text-blue-300 flex justify-between">
                                  <span>Achieved: ₹{Number(card.data.achievedAmount || 0).toLocaleString("en-IN")} ({card.data.achievementPercent}%)</span>
                                  <span>Earned: ₹{Number(card.data.commissionEarned || 0).toLocaleString("en-IN")}</span>
                                </div>
                              )}

                              <div className="mt-2.5 flex items-center justify-between pt-2 border-t border-slate-200/60 dark:border-slate-800">
                                <button
                                  onClick={() => {
                                    setIsOpen(false);
                                    navigate("/representatives");
                                  }}
                                  className="text-[11px] font-bold text-blue-600 dark:text-cyan-400 hover:underline flex items-center gap-1 cursor-pointer"
                                >
                                  Manage Profile <FaExternalLinkAlt size={9} />
                                </button>
                                <button
                                  onClick={() => {
                                    setIsOpen(false);
                                    navigate("/mr-tracking");
                                  }}
                                  className="text-[11px] font-bold text-indigo-600 dark:text-indigo-400 hover:underline flex items-center gap-1 cursor-pointer"
                                >
                                  Track DCR Calls <FaExternalLinkAlt size={9} />
                                </button>
                              </div>
                            </div>
                          )}

                          {/* PRODUCT CARD */}
                          {card.type === "product" && (
                            <div className="p-3 bg-slate-50 dark:bg-slate-900/90 rounded-xl border border-slate-200 dark:border-slate-700 shadow-2xs hover:border-blue-400 transition-all">
                              <div className="flex items-start justify-between gap-2">
                                <div>
                                  <h4 className="font-bold text-slate-900 dark:text-white flex items-center gap-1.5 text-xs">
                                    <FaPills className="text-blue-500" /> {card.data.brandName}
                                  </h4>
                                  <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5 line-clamp-1">
                                    {card.data.composition}
                                  </p>
                                </div>
                                <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-blue-100 dark:bg-blue-950 text-blue-700 dark:text-cyan-300 shrink-0">
                                  {card.data.category || "Pharma"}
                                </span>
                              </div>

                              <div className="grid grid-cols-3 gap-2 mt-2.5 pt-2 border-t border-slate-200/60 dark:border-slate-800 text-[11px]">
                                <div>
                                  <span className="text-slate-400 block text-[10px] uppercase font-bold">Pack</span>
                                  <span className="font-semibold text-slate-700 dark:text-slate-200">{card.data.packSize || "-"}</span>
                                </div>
                                <div>
                                  <span className="text-slate-400 block text-[10px] uppercase font-bold">{card.data.isTopSeller ? "Sales" : "MRP"}</span>
                                  <span className="font-bold text-emerald-600 dark:text-emerald-400">{card.data.mrpDisplay}</span>
                                </div>
                                <div>
                                  <span className="text-slate-400 block text-[10px] uppercase font-bold">{card.data.isTopSeller ? "Volume" : "Stock"}</span>
                                  <span className={`font-bold ${card.data.totalStock > 0 ? "text-blue-600 dark:text-blue-400" : "text-rose-500"}`}>
                                    {card.data.totalStock} Units
                                  </span>
                                </div>
                              </div>

                              <div className="mt-2.5 flex items-center justify-between pt-2 border-t border-slate-200/60 dark:border-slate-800">
                                <span className="text-[10px] text-slate-400">
                                  {card.data.gstPercent !== undefined ? `GST: ${card.data.gstPercent}% | HSN: ${card.data.hsnCode || "-"}` : "Fast-Moving Drug"}
                                </span>
                                <button
                                  onClick={() => {
                                    setIsOpen(false);
                                    navigate("/products");
                                  }}
                                  className="text-[11px] font-bold text-blue-600 dark:text-cyan-400 hover:underline flex items-center gap-1 cursor-pointer"
                                >
                                  View in Master <FaExternalLinkAlt size={9} />
                                </button>
                              </div>
                            </div>
                          )}

                          {/* BATCH CARD */}
                          {card.type === "batch" && (
                            <div className="p-3 bg-slate-50 dark:bg-slate-900/90 rounded-xl border border-slate-200 dark:border-slate-700 shadow-2xs hover:border-indigo-400 transition-all">
                              <div className="flex items-start justify-between gap-2">
                                <div>
                                  <h4 className="font-bold text-slate-900 dark:text-white flex items-center gap-1.5 text-xs">
                                    <FaBoxes className="text-indigo-500" /> Batch: {card.data.batchNo}
                                  </h4>
                                  <p className="text-[11px] font-medium text-slate-600 dark:text-slate-300 mt-0.5">
                                    {card.data.productName} ({card.data.packSize})
                                  </p>
                                </div>
                                <span
                                  className={`px-2 py-0.5 rounded-full text-[10px] font-bold shrink-0 ${
                                    card.data.isExpired
                                      ? "bg-rose-100 text-rose-700 dark:bg-rose-950 dark:text-rose-300"
                                      : card.data.daysLeft <= 90
                                      ? "bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300"
                                      : "bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300"
                                  }`}
                                >
                                  {card.data.isExpired
                                    ? "Expired"
                                    : card.data.daysLeft <= 90
                                    ? `${card.data.daysLeft}d left`
                                    : "Active"}
                                </span>
                              </div>

                              <div className="grid grid-cols-3 gap-2 mt-2 pt-2 border-t border-slate-200/60 dark:border-slate-800 text-[11px]">
                                <div>
                                  <span className="text-slate-400 block text-[10px] uppercase font-bold">Available</span>
                                  <span className="font-bold text-blue-600 dark:text-cyan-400">{card.data.availableQty} Units</span>
                                </div>
                                <div>
                                  <span className="text-slate-400 block text-[10px] uppercase font-bold">MRP / Buy</span>
                                  <span className="font-semibold text-slate-700 dark:text-slate-300">₹{card.data.mrp} / ₹{card.data.purchasePrice}</span>
                                </div>
                                <div>
                                  <span className="text-slate-400 block text-[10px] uppercase font-bold">Expiry Date</span>
                                  <span className="font-bold text-slate-800 dark:text-slate-200 font-mono">
                                    {formatExpiry(card.data.expiryDate)}
                                  </span>
                                </div>
                              </div>

                              <div className="mt-2 flex items-center justify-between pt-2 border-t border-slate-200/60 dark:border-slate-800">
                                <span className="text-[10px] text-slate-500 dark:text-slate-400 flex items-center gap-1">
                                  <FaWarehouse size={10} /> {card.data.warehouseName}
                                </span>
                                <button
                                  onClick={() => {
                                    setIsOpen(false);
                                    navigate("/batches");
                                  }}
                                  className="text-[11px] font-bold text-indigo-600 dark:text-indigo-400 hover:underline flex items-center gap-1 cursor-pointer"
                                >
                                  View Batches <FaExternalLinkAlt size={9} />
                                </button>
                              </div>
                            </div>
                          )}

                          {/* CUSTOMER CARD */}
                          {card.type === "customer" && (
                            <div className="p-3 bg-slate-50 dark:bg-slate-900/90 rounded-xl border border-slate-200 dark:border-slate-700 shadow-2xs hover:border-emerald-400 transition-all">
                              <div className="flex items-start justify-between gap-2">
                                <h4 className="font-bold text-slate-900 dark:text-white flex items-center gap-1.5 text-xs">
                                  <FaUsers className="text-emerald-500" /> {card.data.name}
                                </h4>
                                {card.data.gstin && (
                                  <span className="px-2 py-0.5 rounded text-[10px] font-mono bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-300">
                                    {card.data.gstin}
                                  </span>
                                )}
                              </div>

                              {card.data.address && (
                                <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1 line-clamp-1">
                                  📍 {card.data.address} {card.data.pincode ? `(${card.data.pincode})` : ""}
                                </p>
                              )}

                              {card.data.contacts && card.data.contacts.length > 0 && (
                                <div className="mt-2 pt-2 border-t border-slate-200/60 dark:border-slate-800 space-y-1">
                                  {card.data.contacts.slice(0, 2).map((ct: any, ctIdx: number) => (
                                    <div key={ctIdx} className="flex items-center justify-between text-[11px] text-slate-700 dark:text-slate-300">
                                      <span className="font-semibold">{ct.name}</span>
                                      <div className="flex items-center gap-2 text-slate-500">
                                        {ct.phone && (
                                          <a href={`tel:${ct.phone}`} className="hover:text-blue-500 flex items-center gap-1">
                                            <FaPhoneAlt size={9} /> {ct.phone}
                                          </a>
                                        )}
                                        {ct.email && (
                                          <a href={`mailto:${ct.email}`} className="hover:text-blue-500 flex items-center gap-1">
                                            <FaEnvelope size={9} />
                                          </a>
                                        )}
                                      </div>
                                    </div>
                                  ))}
                                </div>
                              )}

                              <div className="mt-2 flex justify-end pt-1">
                                <button
                                  onClick={() => {
                                    setIsOpen(false);
                                    navigate("/customers");
                                  }}
                                  className="text-[11px] font-bold text-emerald-600 dark:text-emerald-400 hover:underline flex items-center gap-1 cursor-pointer"
                                >
                                  Open in Customers <FaExternalLinkAlt size={9} />
                                </button>
                              </div>
                            </div>
                          )}

                          {/* SUPPLIER CARD */}
                          {card.type === "supplier" && (
                            <div className="p-3 bg-slate-50 dark:bg-slate-900/90 rounded-xl border border-slate-200 dark:border-slate-700 shadow-2xs hover:border-purple-400 transition-all">
                              <div className="flex items-start justify-between gap-2">
                                <h4 className="font-bold text-slate-900 dark:text-white flex items-center gap-1.5 text-xs">
                                  <FaTruck className="text-purple-500" /> {card.data.name}
                                </h4>
                                {card.data.drugLicenseNo && (
                                  <span className="px-2 py-0.5 rounded text-[10px] font-mono bg-purple-50 dark:bg-purple-950 text-purple-700 dark:text-purple-300">
                                    DL: {card.data.drugLicenseNo}
                                  </span>
                                )}
                              </div>

                              {card.data.contacts && card.data.contacts.length > 0 && (
                                <div className="mt-2 pt-2 border-t border-slate-200/60 dark:border-slate-800 space-y-1">
                                  {card.data.contacts.slice(0, 2).map((ct: any, ctIdx: number) => (
                                    <div key={ctIdx} className="flex items-center justify-between text-[11px] text-slate-700 dark:text-slate-300">
                                      <span className="font-semibold">{ct.name}</span>
                                      {ct.phone && (
                                        <a href={`tel:${ct.phone}`} className="hover:text-blue-500 flex items-center gap-1">
                                          <FaPhoneAlt size={9} /> {ct.phone}
                                        </a>
                                      )}
                                    </div>
                                  ))}
                                </div>
                              )}

                              <div className="mt-2 flex justify-end pt-1">
                                <button
                                  onClick={() => {
                                    setIsOpen(false);
                                    navigate("/suppliers");
                                  }}
                                  className="text-[11px] font-bold text-purple-600 dark:text-purple-400 hover:underline flex items-center gap-1 cursor-pointer"
                                >
                                  Open in Suppliers <FaExternalLinkAlt size={9} />
                                </button>
                              </div>
                            </div>
                          )}

                          {/* PURCHASE ORDER CARD */}
                          {card.type === "purchase" && (
                            <div className="p-3 bg-slate-50 dark:bg-slate-900/90 rounded-xl border border-slate-200 dark:border-slate-700 shadow-2xs hover:border-amber-400 transition-all">
                              <div className="flex items-start justify-between gap-2">
                                <div>
                                  <div className="flex items-center gap-1.5">
                                    <span className="font-mono font-bold text-xs text-amber-600 dark:text-amber-400 flex items-center gap-1">
                                      <FaFileInvoiceDollar /> {card.data.poNumber}
                                    </span>
                                    <span className={`px-2 py-0.5 text-[9px] font-bold uppercase rounded-full ${
                                      card.data.status?.toLowerCase() === "received"
                                        ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300"
                                        : "bg-amber-100 text-amber-700 dark:bg-amber-950 dark:text-amber-300"
                                    }`}>
                                      {card.data.status || "Completed"}
                                    </span>
                                  </div>
                                  <p className="text-[11px] font-semibold text-slate-800 dark:text-slate-200 mt-1 flex items-center gap-1">
                                    <FaTruck className="text-purple-500" size={10} /> {card.data.supplierName}
                                  </p>
                                </div>
                                <div className="text-right">
                                  <span className="text-[10px] text-slate-400 block font-semibold uppercase">Total PO</span>
                                  <span className="font-bold text-xs text-emerald-600 dark:text-emerald-400">
                                    ₹{Number(card.data.netAmount || 0).toLocaleString("en-IN")}
                                  </span>
                                </div>
                              </div>

                              {/* Items preview list */}
                              {card.data.items && card.data.items.length > 0 && (
                                <div className="mt-2.5 pt-2 border-t border-slate-200/60 dark:border-slate-800 space-y-1">
                                  <span className="text-[10px] uppercase font-bold text-slate-400 block">
                                    Ordered Items ({card.data.items.length})
                                  </span>
                                  <div className="space-y-1 max-h-24 overflow-y-auto pr-1">
                                    {card.data.items.slice(0, 3).map((it: any, iIdx: number) => (
                                      <div key={iIdx} className="flex items-center justify-between text-[11px] bg-white dark:bg-slate-800 px-2 py-1 rounded border border-slate-200/60 dark:border-slate-700">
                                        <span className="font-medium text-slate-700 dark:text-slate-200 truncate max-w-[180px]">
                                          💊 {it.brandName} {it.packSize ? `(${it.packSize})` : ""}
                                        </span>
                                        <span className="text-slate-500 font-semibold text-[10px]">
                                          {it.quantity} units @ ₹{it.purchasePrice}
                                        </span>
                                      </div>
                                    ))}
                                    {card.data.items.length > 3 && (
                                      <p className="text-[10px] text-slate-400 text-center italic">
                                        +{card.data.items.length - 3} more items in order
                                      </p>
                                    )}
                                  </div>
                                </div>
                              )}

                              <div className="mt-2.5 flex items-center justify-between text-[10px] text-slate-500 pt-2 border-t border-slate-200/60 dark:border-slate-800">
                                <span className="flex items-center gap-1">
                                  <FaWarehouse size={10} /> {card.data.warehouseName} • {card.data.invoiceDate ? new Date(card.data.invoiceDate).toLocaleDateString("en-IN") : "-"}
                                </span>
                                <button
                                  onClick={() => {
                                    setIsOpen(false);
                                    navigate("/purchase-history");
                                  }}
                                  className="text-[11px] font-bold text-amber-600 dark:text-amber-400 hover:underline flex items-center gap-1 cursor-pointer"
                                >
                                  View Purchases <FaExternalLinkAlt size={9} />
                                </button>
                              </div>
                            </div>
                          )}

                          {/* SALES INVOICE CARD */}
                          {card.type === "sale" && (
                            <div className="p-3 bg-slate-50 dark:bg-slate-900/90 rounded-xl border border-slate-200 dark:border-slate-700 shadow-2xs hover:border-blue-400 transition-all">
                              <div className="flex items-start justify-between gap-2">
                                <div>
                                  <div className="flex items-center gap-1.5">
                                    <span className="font-mono font-bold text-xs text-blue-600 dark:text-cyan-400 flex items-center gap-1">
                                      <FaFileInvoiceDollar /> {card.data.invoiceNo}
                                    </span>
                                    <span className="px-2 py-0.5 text-[9px] font-bold uppercase rounded-full bg-blue-100 text-blue-700 dark:bg-blue-950 dark:text-cyan-300">
                                      {card.data.paymentMode || "Cash"}
                                    </span>
                                  </div>
                                  <p className="text-[11px] font-semibold text-slate-800 dark:text-slate-200 mt-1 flex items-center gap-1">
                                    <FaUsers className="text-emerald-500" size={10} /> {card.data.customerName}
                                  </p>
                                </div>
                                <div className="text-right">
                                  <span className="text-[10px] text-slate-400 block font-semibold uppercase">Net Invoice</span>
                                  <span className="font-bold text-xs text-blue-600 dark:text-cyan-400">
                                    ₹{Number(card.data.netAmount || 0).toLocaleString("en-IN")}
                                  </span>
                                </div>
                              </div>

                              {/* Items preview */}
                              {card.data.items && card.data.items.length > 0 && (
                                <div className="mt-2.5 pt-2 border-t border-slate-200/60 dark:border-slate-800 space-y-1">
                                  <span className="text-[10px] uppercase font-bold text-slate-400 block">
                                    Billed Items ({card.data.items.length})
                                  </span>
                                  <div className="space-y-1 max-h-24 overflow-y-auto pr-1">
                                    {card.data.items.slice(0, 3).map((it: any, iIdx: number) => (
                                      <div key={iIdx} className="flex items-center justify-between text-[11px] bg-white dark:bg-slate-800 px-2 py-1 rounded border border-slate-200/60 dark:border-slate-700">
                                        <span className="font-medium text-slate-700 dark:text-slate-200 truncate max-w-[180px]">
                                          💊 {it.brandName}
                                        </span>
                                        <span className="text-slate-500 font-semibold text-[10px]">
                                          {it.quantity} units @ ₹{it.salePrice}
                                        </span>
                                      </div>
                                    ))}
                                    {card.data.items.length > 3 && (
                                      <p className="text-[10px] text-slate-400 text-center italic">
                                        +{card.data.items.length - 3} more items in invoice
                                      </p>
                                    )}
                                  </div>
                                </div>
                              )}

                              <div className="mt-2.5 flex items-center justify-between text-[10px] text-slate-500 pt-2 border-t border-slate-200/60 dark:border-slate-800">
                                <span className="flex items-center gap-1">
                                  <FaWarehouse size={10} /> {card.data.warehouseName || "Main"} • {card.data.saleDate ? new Date(card.data.saleDate).toLocaleDateString("en-IN") : "-"}
                                </span>
                                <button
                                  onClick={() => {
                                    setIsOpen(false);
                                    navigate("/sales-history");
                                  }}
                                  className="text-[11px] font-bold text-blue-600 dark:text-blue-400 hover:underline flex items-center gap-1 cursor-pointer"
                                >
                                  View Sales <FaExternalLinkAlt size={9} />
                                </button>
                              </div>
                            </div>
                          )}

                          {/* LEDGER CARD */}
                          {card.type === "ledger" && (
                            <div className="p-3 bg-slate-50 dark:bg-slate-900/90 rounded-xl border border-slate-200 dark:border-slate-700 shadow-2xs hover:border-emerald-400 transition-all">
                              <div className="flex items-start justify-between gap-2">
                                <div>
                                  <h4 className="font-bold text-slate-900 dark:text-white flex items-center gap-1.5 text-xs">
                                    <FaBook className="text-emerald-500" /> {card.data.partyName}
                                  </h4>
                                  <span className="text-[10px] uppercase font-bold text-slate-400">
                                    {card.data.partyType} Ledger
                                  </span>
                                </div>
                                <div className="text-right">
                                  <span className="text-[10px] text-slate-400 block font-semibold uppercase">Current Balance</span>
                                  <span className={`font-bold text-xs ${card.data.balanceType === "Dr" ? "text-rose-600 dark:text-rose-400" : "text-emerald-600 dark:text-emerald-400"}`}>
                                    ₹{Number(card.data.balance || 0).toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 })} {card.data.balanceType || "Dr"}
                                  </span>
                                </div>
                              </div>

                              <div className="grid grid-cols-2 gap-2 mt-2 pt-2 border-t border-slate-200/60 dark:border-slate-800 text-[10px] text-slate-600 dark:text-slate-300">
                                <span>Debits (Dr): <strong className="text-slate-800 dark:text-slate-200">₹{Number(card.data.totalDebit || 0).toLocaleString("en-IN")}</strong></span>
                                <span>Credits (Cr): <strong className="text-slate-800 dark:text-slate-200">₹{Number(card.data.totalCredit || 0).toLocaleString("en-IN")}</strong></span>
                              </div>

                              <div className="mt-2 flex items-center justify-between pt-2 border-t border-slate-200/60 dark:border-slate-800">
                                <span className="text-[10px] text-slate-400">{card.data.entriesCount} total transaction(s)</span>
                                <button
                                  onClick={() => {
                                    setIsOpen(false);
                                    navigate(card.data.id ? `/ledger/${card.data.id}` : "/ledger");
                                  }}
                                  className="text-[11px] font-bold text-emerald-600 dark:text-emerald-400 hover:underline flex items-center gap-1 cursor-pointer"
                                >
                                  Open Statement <FaExternalLinkAlt size={9} />
                                </button>
                              </div>
                            </div>
                          )}

                          {/* SUMMARY CARD */}
                          {card.type === "summary" && (
                            <div className="grid grid-cols-2 gap-2 mt-2">
                              <button
                                onClick={() => {
                                  setIsOpen(false);
                                  navigate("/products");
                                }}
                                className="p-2.5 bg-blue-50/80 dark:bg-blue-950/40 rounded-xl border border-blue-200 dark:border-blue-800 text-center hover:bg-blue-100 dark:hover:bg-blue-900/60 transition-all cursor-pointer"
                              >
                                <span className="text-[10px] font-bold uppercase text-blue-600 dark:text-cyan-300 block">Products</span>
                                <span className="text-base font-bold text-slate-800 dark:text-white">{card.data.products}</span>
                              </button>
                              <button
                                onClick={() => {
                                  setIsOpen(false);
                                  navigate("/batches");
                                }}
                                className="p-2.5 bg-indigo-50/80 dark:bg-indigo-950/40 rounded-xl border border-indigo-200 dark:border-indigo-800 text-center hover:bg-indigo-100 dark:hover:bg-indigo-900/60 transition-all cursor-pointer"
                              >
                                <span className="text-[10px] font-bold uppercase text-indigo-600 dark:text-indigo-300 block">Batches</span>
                                <span className="text-base font-bold text-slate-800 dark:text-white">{card.data.batches}</span>
                              </button>
                              <button
                                onClick={() => {
                                  setIsOpen(false);
                                  navigate("/customers");
                                }}
                                className="p-2.5 bg-emerald-50/80 dark:bg-emerald-950/40 rounded-xl border border-emerald-200 dark:border-emerald-800 text-center hover:bg-emerald-100 dark:hover:bg-emerald-900/60 transition-all cursor-pointer"
                              >
                                <span className="text-[10px] font-bold uppercase text-emerald-600 dark:text-emerald-300 block">Customers</span>
                                <span className="text-base font-bold text-slate-800 dark:text-white">{card.data.customers}</span>
                              </button>
                              <button
                                onClick={() => {
                                  setIsOpen(false);
                                  navigate("/suppliers");
                                }}
                                className="p-2.5 bg-purple-50/80 dark:bg-purple-950/40 rounded-xl border border-purple-200 dark:border-purple-800 text-center hover:bg-purple-100 dark:hover:bg-purple-900/60 transition-all cursor-pointer"
                              >
                                <span className="text-[10px] font-bold uppercase text-purple-600 dark:text-purple-300 block">Suppliers</span>
                                <span className="text-base font-bold text-slate-800 dark:text-white">{card.data.suppliers}</span>
                              </button>
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Suggestion Chips attached to bot message */}
                  {msg.suggestions && msg.suggestions.length > 0 && (
                    <div className="mt-3 flex flex-wrap gap-1.5 pt-2 border-t border-slate-100 dark:border-slate-700/60">
                      {msg.suggestions.map((sug, sIdx) => (
                        <button
                          key={sIdx}
                          onClick={() => handleSend(sug)}
                          className="px-2.5 py-1 text-[11px] font-semibold bg-slate-100 dark:bg-slate-700/80 text-slate-700 dark:text-slate-200 rounded-full hover:bg-blue-100 dark:hover:bg-blue-900/60 hover:text-blue-700 dark:hover:text-cyan-300 transition-all cursor-pointer border border-slate-200 dark:border-slate-600"
                        >
                          {sug}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
                <div className="flex items-center gap-1.5 mt-1 px-1">
                  <span className="text-[10px] text-slate-400">{msg.timestamp}</span>
                  {msg.sender === "bot" && (
                    <>
                      <button
                        type="button"
                        onClick={() => copyMessageText(msg.id, msg.text, msg.cards)}
                        className="text-slate-400 hover:text-emerald-500 transition-all cursor-pointer p-0.5 ml-1"
                        title={copiedMsgId === msg.id ? "Copied!" : "Copy Answer"}
                      >
                        {copiedMsgId === msg.id ? (
                          <FaCheck size={10} className="text-emerald-500" />
                        ) : (
                          <FaCopy size={10} />
                        )}
                      </button>
                      <button
                        type="button"
                        onClick={() => speakText(msg.text, msg.cards, true)}
                        className="text-slate-400 hover:text-blue-600 dark:hover:text-cyan-300 transition-all cursor-pointer p-0.5"
                        title={language === "hi" ? "आवाज में सुनें (बोलें)" : "Listen aloud"}
                      >
                        <FaVolumeUp size={10} />
                      </button>
                    </>
                  )}
                </div>
              </div>
            ))}

            {loading && (
              <div className="flex items-center gap-2 text-slate-500 dark:text-slate-400 text-xs px-3 py-2 bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700/80 w-fit">
                <div className="flex gap-1">
                  <div className="w-1.5 h-1.5 bg-blue-600 rounded-full animate-bounce [animation-delay:-0.3s]"></div>
                  <div className="w-1.5 h-1.5 bg-blue-600 rounded-full animate-bounce [animation-delay:-0.15s]"></div>
                  <div className="w-1.5 h-1.5 bg-blue-600 rounded-full animate-bounce"></div>
                </div>
                <span>{language === "hi" ? "डेटाबेस में खोज रहे हैं..." : "Searching enterprise database..."}</span>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Live Audio Playback Controller Bar */}
          {isSpeaking && (
            <div className="px-3 py-1.5 bg-gradient-to-r from-blue-600 to-indigo-600 text-white flex items-center justify-between text-xs shadow-md border-t border-blue-400/30 shrink-0">
              <div className="flex items-center gap-2">
                {/* Animated Waveform Equalizer */}
                <div className="flex items-end gap-0.5 h-3">
                  <span className="w-0.5 bg-amber-300 rounded-full animate-bounce [animation-duration:0.6s]"></span>
                  <span className="w-0.5 bg-amber-300 rounded-full animate-bounce [animation-duration:0.4s]"></span>
                  <span className="w-0.5 bg-amber-300 rounded-full animate-bounce [animation-duration:0.8s]"></span>
                  <span className="w-0.5 bg-amber-300 rounded-full animate-bounce [animation-duration:0.5s]"></span>
                </div>
                <span className="text-[11px] font-semibold text-white/95">
                  {isPaused
                    ? (language === "hi" ? "आवाज रोकी गई" : "Audio Paused")
                    : (language === "hi" ? "आवाज में बोल रहा है..." : "Speaking response...")}
                </span>
              </div>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => {
                    const nextRate = speechRate === 0.85 ? 1.0 : speechRate === 1.0 ? 1.25 : 0.85;
                    setSpeechRate(nextRate);
                  }}
                  className="px-1.5 py-0.5 rounded bg-white/20 text-[10px] font-bold hover:bg-white/30 cursor-pointer"
                  title="Speech Speed"
                >
                  {speechRate}x
                </button>
                {isPaused ? (
                  <button
                    type="button"
                    onClick={resumeSpeech}
                    className="p-1 rounded bg-white/20 hover:bg-white/30 text-white cursor-pointer"
                    title="Resume Speech"
                  >
                    <FaPlay size={10} />
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={pauseSpeech}
                    className="p-1 rounded bg-white/20 hover:bg-white/30 text-white cursor-pointer"
                    title="Pause Speech"
                  >
                    <FaPause size={10} />
                  </button>
                )}
                <button
                  type="button"
                  onClick={stopSpeech}
                  className="p-1 rounded bg-rose-500 hover:bg-rose-600 text-white cursor-pointer shadow-xs"
                  title="Stop Speech"
                >
                  <FaStop size={10} />
                </button>
              </div>
            </div>
          )}

          {/* Quick Suggestions Bar */}
          <div className="px-3 py-1.5 bg-slate-100/90 dark:bg-slate-900 border-t border-slate-200 dark:border-slate-800 overflow-x-auto flex items-center gap-1.5 scrollbar-none shrink-0">
            {quickSuggestions.map((sug, idx) => (
              <button
                key={idx}
                onClick={() => handleSend(sug)}
                className="px-2.5 py-0.5 text-[11px] font-medium bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 rounded-full whitespace-nowrap border border-slate-200 dark:border-slate-700 hover:border-blue-500 hover:text-blue-600 dark:hover:text-cyan-300 transition-all cursor-pointer shrink-0"
              >
                {sug}
              </button>
            ))}
          </div>

          {/* Recent Searches Bar */}
          {recentSearches.length > 0 && !input && (
            <div className="px-3 py-1 bg-slate-50 dark:bg-slate-900/60 border-t border-slate-200/60 dark:border-slate-800/60 flex items-center gap-1.5 overflow-x-auto scrollbar-none text-[10px] shrink-0">
              <span className="text-slate-400 flex items-center gap-1 shrink-0 font-medium">
                <FaHistory size={8} /> Recent:
              </span>
              {recentSearches.slice(0, 4).map((rec, rIdx) => (
                <button
                  key={rIdx}
                  type="button"
                  onClick={() => handleSend(rec)}
                  className="px-2 py-0.5 rounded-full bg-slate-200/70 dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:text-blue-600 dark:hover:text-cyan-300 hover:bg-slate-300/80 transition-all whitespace-nowrap shrink-0 cursor-pointer"
                >
                  {rec}
                </button>
              ))}
            </div>
          )}

          {/* Chat Input Bar */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSend();
            }}
            className="p-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] bg-white dark:bg-slate-900 border-t border-slate-200 dark:border-slate-800 flex items-center gap-2 shrink-0 relative"
          >
            {/* Slash Command Autocomplete Palette */}
            {input.startsWith("/") && (
              <div className="absolute bottom-full left-3 right-3 mb-2 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl shadow-2xl p-2 z-50 max-h-48 overflow-y-auto space-y-1 backdrop-blur-md">
                <div className="text-[10px] font-bold text-slate-400 px-2 py-0.5 uppercase tracking-wider flex items-center gap-1">
                  <FaTerminal size={9} /> {language === "hi" ? "कमांड्स शॉर्टकट्स" : "Slash Commands"}
                </div>
                {SLASH_COMMANDS.filter((sc) =>
                  sc.cmd.startsWith(input.toLowerCase()) ||
                  sc.label.toLowerCase().includes(input.slice(1).toLowerCase()) ||
                  sc.hiLabel.includes(input.slice(1))
                ).map((sc, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => {
                      setInput(sc.cmd);
                      handleSend(sc.cmd);
                    }}
                    className="w-full text-left px-2.5 py-1.5 rounded-xl hover:bg-blue-50 dark:hover:bg-slate-700/80 flex items-center justify-between transition-all cursor-pointer group"
                  >
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-mono font-bold text-blue-600 dark:text-cyan-400 group-hover:underline">
                        {sc.cmd}
                      </span>
                      <span className="text-xs text-slate-700 dark:text-slate-200 font-medium">
                        {language === "hi" ? sc.hiLabel : sc.label}
                      </span>
                    </div>
                    <span className="text-[10px] text-slate-400 hidden sm:inline">{sc.desc}</span>
                  </button>
                ))}
              </div>
            )}

            <button
              type="button"
              onClick={toggleVoiceInput}
              className={`p-2 rounded-xl transition-all cursor-pointer ${
                isListening
                  ? "bg-rose-500 text-white animate-pulse"
                  : "bg-slate-100 dark:bg-slate-800 text-slate-500 hover:text-blue-600 dark:hover:text-cyan-400"
              }`}
              title={isListening ? "Listening... (Click to stop)" : "Search by voice"}
            >
              {isListening ? <FaMicrophoneSlash size={14} /> : <FaMicrophone size={14} />}
            </button>

            <div className="relative flex-1">
              <input
                ref={inputRef}
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder={
                  isListening
                    ? (language === "hi" ? "सुन रहे हैं... अभी बोलें" : "Listening... speak now")
                    : (language === "hi"
                        ? "सर्च करें या / दबाएं (/stock, /expiry, /pl, /rep)..."
                        : "Search or type / (/stock, /expiry, /pl, /rep)...")
                }
                className="w-full pl-3 pr-8 py-2 text-sm sm:text-xs bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
                disabled={loading}
              />
              <FaSearch size={11} className="absolute right-3 top-3 text-slate-400 pointer-events-none" />
            </div>

            <button
              type="submit"
              disabled={!input.trim() || loading}
              className="p-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white disabled:opacity-40 transition-all cursor-pointer shadow-md disabled:cursor-not-allowed"
              title="Send message"
            >
              <FaPaperPlane size={13} />
            </button>
          </form>
        </div>
      )}
    </>
  );
};

export default ChatbotWidget;
