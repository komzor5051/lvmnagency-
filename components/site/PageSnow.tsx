"use client";

import { Snowfall } from "@/components/editorial-home/WinterScene";
import { useNewYear } from "./useNewYear";

export default function PageSnow() {
  return useNewYear() ? <Snowfall /> : null;
}
