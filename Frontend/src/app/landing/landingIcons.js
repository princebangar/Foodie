import {
  Award, Bike, Clock, Heart, Leaf, MapPin, Navigation, Percent, Rocket, ShieldCheck, ShoppingBag, Smartphone, Star,
  Store, Target, Users, UtensilsCrossed, Wallet,
} from "lucide-react"

/** Icons admin can choose for landing page cards and steps. */
export const LANDING_ICONS = {
  rocket: Rocket, award: Award, navigation: Navigation, map: MapPin, food: UtensilsCrossed, clock: Clock, star: Star,
  heart: Heart, store: Store, bike: Bike, shield: ShieldCheck, phone: Smartphone, bag: ShoppingBag, leaf: Leaf,
  percent: Percent, users: Users, target: Target, wallet: Wallet,
}

export const landingIcon = (name, fallback = Star) => LANDING_ICONS[name] || fallback
