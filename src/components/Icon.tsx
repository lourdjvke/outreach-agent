import {
  Accessibility,
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  AtSign,
  BadgeCheck,
  BatteryCharging,
  BatteryLow,
  Bell,
  BellOff,
  Briefcase,
  Calendar,
  Check,
  CheckCheck,
  ChevronRight,
  Code2,
  Compass,
  Copy,
  Download,
  ExternalLink,
  Eye,
  EyeOff,
  FileCode2,
  FileText,
  Globe,
  Home,
  KeyRound,
  Layers,
  Link2,
  Lock,
  LockOpen,
  Mail,
  MapPin,
  Maximize2,
  MessageCircle,
  MessageSquare,
  MessagesSquare,
  Mic,
  Minimize2,
  Palette,
  Pause,
  Phone,
  Play,
  Plus,
  Radar,
  RefreshCw,
  Send,
  Settings,
  ShieldCheck,
  SlidersHorizontal,
  Smartphone,
  Sparkles,
  Target,
  Trash2,
  Upload,
  User,
  UserX,
  Wallet,
  X,
  type LucideProps,
} from 'lucide-react';

export type IconName =
  | 'home'
  | 'work'
  | 'briefcase'
  | 'mail'
  | 'forum'
  | 'chat'
  | 'message'
  | 'portfolio'
  | 'globe'
  | 'public'
  | 'settings'
  | 'play'
  | 'play_arrow'
  | 'pause'
  | 'send'
  | 'chevron_right'
  | 'arrow_back'
  | 'arrow_forward'
  | 'open_in_new'
  | 'north_east'
  | 'eye'
  | 'visibility'
  | 'eye_off'
  | 'visibility_off'
  | 'upload'
  | 'upload_file'
  | 'mic'
  | 'key'
  | 'check'
  | 'done_all'
  | 'verified'
  | 'verified_user'
  | 'notifications'
  | 'notifications_active'
  | 'notifications_off'
  | 'mark_chat_read'
  | 'tune'
  | 'workspace_premium'
  | 'download'
  | 'refresh'
  | 'content_copy'
  | 'copy'
  | 'link'
  | 'lock'
  | 'lock_open'
  | 'accessibility_new'
  | 'layers'
  | 'battery_saver'
  | 'battery_charging_full'
  | 'screen_lock_portrait'
  | 'picture_as_pdf'
  | 'markdown'
  | 'expand_content'
  | 'collapse_content'
  | 'warning'
  | 'person_off'
  | 'user'
  | 'phone'
  | 'at_sign'
  | 'palette'
  | 'file_text'
  | 'map_pin'
  | 'calendar'
  | 'target'
  | 'radar'
  | 'code'
  | 'sparkles'
  | 'compass'
  | 'plus'
  | 'trash'
  | 'close'
  | 'wallet';

const ICON_MAP: Record<string, React.ComponentType<LucideProps>> = {
  home: Home,
  work: Briefcase,
  briefcase: Briefcase,
  mail: Mail,
  forum: MessagesSquare,
  chat: MessageCircle,
  message: MessageSquare,
  portfolio: Globe,
  globe: Globe,
  public: Globe,
  settings: Settings,
  play: Play,
  play_arrow: Play,
  pause: Pause,
  send: Send,
  chevron_right: ChevronRight,
  arrow_back: ArrowLeft,
  arrow_forward: ArrowRight,
  open_in_new: ExternalLink,
  north_east: ArrowUpRight,
  eye: Eye,
  visibility: Eye,
  eye_off: EyeOff,
  visibility_off: EyeOff,
  upload: Upload,
  upload_file: Upload,
  mic: Mic,
  key: KeyRound,
  check: Check,
  done_all: CheckCheck,
  verified: BadgeCheck,
  verified_user: ShieldCheck,
  notifications: Bell,
  notifications_active: Bell,
  notifications_off: BellOff,
  mark_chat_read: CheckCheck,
  tune: SlidersHorizontal,
  workspace_premium: Sparkles,
  download: Download,
  refresh: RefreshCw,
  content_copy: Copy,
  copy: Copy,
  link: Link2,
  lock: Lock,
  lock_open: LockOpen,
  accessibility_new: Accessibility,
  layers: Layers,
  battery_saver: BatteryLow,
  battery_charging_full: BatteryCharging,
  screen_lock_portrait: Smartphone,
  picture_as_pdf: FileText,
  markdown: FileCode2,
  expand_content: Maximize2,
  collapse_content: Minimize2,
  warning: AlertTriangle,
  person_off: UserX,
  user: User,
  phone: Phone,
  at_sign: AtSign,
  palette: Palette,
  file_text: FileText,
  map_pin: MapPin,
  calendar: Calendar,
  target: Target,
  radar: Radar,
  code: Code2,
  sparkles: Sparkles,
  compass: Compass,
  plus: Plus,
  trash: Trash2,
  close: X,
  wallet: Wallet,
};

interface IconProps extends LucideProps {
  name: string;
}

export function Icon({ name, size = 20, strokeWidth = 2, className, ...rest }: IconProps) {
  const Cmp = ICON_MAP[name] || Globe;
  return (
    <Cmp
      size={size}
      strokeWidth={strokeWidth}
      className={className ? `oa-svg-icon ${className}` : 'oa-svg-icon'}
      aria-hidden="true"
      {...rest}
    />
  );
}
