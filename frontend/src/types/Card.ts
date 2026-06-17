// src/types/Card.ts
import { Heart, Footprints, Moon, Weight, Flame, Droplets, LucideIcon } from 'lucide-react-native';

export interface CardProps {
    image: LucideIcon;
    title: string;
    desc: string;
    unit?: string;
    color?: string;
    screen?: string; 
}

export const cardsData: CardProps[] = [
    {
        image: Footprints,
        title: "Шаги",
        desc: "8,497",
        color: "#4d9fff",
        unit: "",
        screen: "/(stats)/steps", 
    },
    {
        image: Heart,
        title: "Пульс",
        desc: "73",
        color: "#ff6b8a",
        unit: "bpm",
        screen: "/(stats)/heart-rate",
    },
    {
        image: Moon,
        title: "Сон",
        desc: "8.5",
        color: "#7fb8ff",
        unit: "ч",
        screen: "/(stats)/sleep",
    },
    {
        image: Weight,
        title: "Вес",
        desc: "80",
        color: "#b3d9ff",
        unit: "кг",
        screen: "/(stats)/weight",
    },
    {
        image: Flame,
        title: "Каллории",
        desc: "153",
        color: "#ffa500",
        unit: "кк",
        screen: "/(stats)/calories",
    },
    {
        image: Droplets,
        title: "Вода",
        desc: "1.2",
        color: "#00d4ff",
        unit: "л",
        screen: "/(stats)/water",
    },
];