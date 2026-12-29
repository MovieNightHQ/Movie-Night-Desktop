import {
  FaCheckCircle,
  FaClock,
  FaList,
  FaPlayCircle,
  FaTimesCircle,
} from "react-icons/fa";

export const STATUS = [
  { name: "All", icon: FaList },
  { name: "Completed", icon: FaCheckCircle },
  { name: "Watching", icon: FaPlayCircle },
  { name: "Watch Later", icon: FaClock },
  { name: "Dropped", icon: FaTimesCircle },
];
