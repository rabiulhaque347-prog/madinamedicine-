"use client";
/* eslint-disable @typescript-eslint/no-explicit-any */
import React from 'react';
import { AiAssistantPanel } from '../ai';
import type { Shop } from '../useShop';

export default function AiAssistant({ shop }: { shop: Shop }) {
  const { t, language, aiToolsRef } = shop;
  return (
    <div key="ai-tab">
      <AiAssistantPanel t={t} language={language} toolsRef={aiToolsRef} />
    </div>
  );
}
