"use client";
import React from 'react';
import {
  Activity, AlertTriangle, ArrowDown, ArrowLeft, ArrowRight, ArrowUpRight, BadgePercent, Banknote, BarChart3, Bot, Building2, Calculator, CalendarDays, CalendarRange, Camera, Check, CheckCheck, ChevronDown,
  CircleAlert, CircleCheck, CircleX, ClipboardCheck, ClipboardList, Clock, Cloud, CloudOff, CreditCard, Download, Eye, EyeOff, FileText, HandCoins, History, Image as Picture, Info, Landmark, LayoutGrid, Lightbulb, LineChart, Loader2,
  Lock, LockOpen, LogOut, MapPin, Megaphone, Menu, Monitor, Moon, NotebookPen, Package, PackageCheck, PackagePlus, PackageX, Palette, PanelLeft, Pencil, Phone, Pill, Plus, Printer, ReceiptText, RotateCcw, Save, Search, Send, Settings, ShieldCheck,
  ShoppingCart, Smartphone, Sparkles, Stethoscope, Store, Sun, Tag, Trash2, TrendingDown, TrendingUp, Truck, Undo2, Upload, User, Users, Wallet, WifiOff, Wrench, X, type LucideIcon,
} from 'lucide-react';

/** Every icon of the app: one family, one line width. */
const ICONS = {
  activity: Activity, ai: Sparkles, alert: AlertTriangle, bank: Landmark, bot: Bot, building: Building2, calc: Calculator, calendar: CalendarDays, camera: Camera, card: CreditCard, cart: ShoppingCart, cash: Banknote, chart: BarChart3, check: Check, checks: CheckCheck,
  clipboard: ClipboardList, clock: Clock, close: X, closing: ClipboardCheck, cloud: Cloud, collect: HandCoins, cut: BadgePercent, day: CalendarDays, dots: LayoutGrid, down: ArrowDown, download: Download, drop: ChevronDown, edit: Pencil, error: CircleX, expense: ArrowUpRight, eye: Eye, eyeOff: EyeOff, file: FileText,
  gallery: Picture, health: Stethoscope, history: History, info: Info, invoice: ReceiptText, khata: NotebookPen, left: ArrowLeft, light: Sun, line: LineChart, loading: Loader2, lock: Lock, logout: LogOut, menu: Menu, month: CalendarRange, moon: Moon, notice: Megaphone, offline: WifiOff, noCloud: CloudOff, ok: CircleCheck,
  out: PackageX, palette: Palette, panel: PanelLeft, phone: Phone, pill: Pill, pin: MapPin, plus: Plus, print: Printer, refund: Undo2, reset: RotateCcw, right: ArrowRight, save: Save, screen: Monitor, search: Search, send: Send, settings: Settings, shield: ShieldCheck, smartphone: Smartphone, stock: Package, stockIn: PackagePlus, received: PackageCheck,
  store: Store, tag: Tag, tip: Lightbulb, tools: Wrench, trash: Trash2, trendDown: TrendingDown, trendUp: TrendingUp, truck: Truck, unlock: LockOpen, upload: Upload, user: User, users: Users, wallet: Wallet, warn: CircleAlert,
} satisfies Record<string, LucideIcon>;
export type IconName = keyof typeof ICONS;

/** `size` in px; without it the icon is as big as the text around it. */
export const Icon = React.memo(function Icon({ name, size, className = '', label }: { name: IconName; size?: number; className?: string; label?: string }) {
  const Shape = ICONS[name];
  return <Shape className={`ic ${name === 'loading' ? 'animate-spin' : ''} ${className}`} style={size ? { width: size, height: size } : undefined} strokeWidth={1.75} aria-hidden={label ? undefined : true} aria-label={label} role={label ? 'img' : undefined} />;
});
