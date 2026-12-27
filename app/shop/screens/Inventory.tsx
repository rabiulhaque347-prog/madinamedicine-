"use client";
/* eslint-disable @typescript-eslint/no-explicit-any */
import React from 'react';
import { SearchBox, allCategories } from '../shared';
import type { Shop } from '../useShop';

export default function Inventory({ shop }: { shop: Shop }) {
  const { isDarkMode, t, filteredMedicines, setSearchTerm, selectedCategory, setSelectedCategory, currentUserRole, checkShouldRenderTabOption, pagedMedicines, invPage, INV_PAGE_SIZE, editingId, activeThreshold, editFormData, handleEditFormChange, currencySymbol, saveEditedMedicine, closeEdit, setEditingId, startEditing, deleteMedicine, invTotalPages, setInvPage } = shop;
  return (
    <div className="flex flex-col gap-4">
      <div className={`rounded-2xl border overflow-hidden ${isDarkMode ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'}`}>

        {/* ── Toolbar ── */}
        <div className={`flex items-center justify-between gap-3 px-4 py-3 border-b flex-wrap ${isDarkMode ? 'border-slate-800' : 'border-slate-100'}`}>
          <div className="flex items-center gap-2.5">
            <span className={`text-xs font-semibold uppercase tracking-widest ${isDarkMode ? 'text-slate-500' : 'text-slate-400'}`}>
              {t("Stock List", "স্টক তালিকা")}
            </span>
            <span className={`text-xs font-semibold px-2.5 py-0.5 rounded-full ${isDarkMode ? 'bg-indigo-950 text-indigo-400' : 'bg-indigo-50 text-indigo-500'}`}>
              {filteredMedicines.length}
            </span>
          </div>
          <div className="flex items-center gap-2">
            <div className="relative">
              <svg className={`absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 pointer-events-none ${isDarkMode ? 'text-slate-600' : 'text-slate-400'}`} fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><circle cx="11" cy="11" r="8" /><path d="m21 21-4.35-4.35" /></svg>
              <SearchBox
                onSearch={setSearchTerm}
                placeholder={t("Search...", "খুঁজুন...")}
                className={`pl-8 pr-3 py-1.5 text-sm rounded-lg border outline-none w-44 ${isDarkMode ? 'bg-slate-800 border-slate-700 text-white placeholder:text-slate-600' : 'bg-slate-50 border-slate-200 text-slate-800'}`}
              />
            </div>
            <select
              value={selectedCategory}
              onChange={e => setSelectedCategory(e.target.value)}
              className={`px-3 py-1.5 text-sm rounded-lg border outline-none cursor-pointer ${isDarkMode ? 'bg-slate-800 border-slate-700 text-white' : 'bg-slate-50 border-slate-200 text-slate-700'}`}
            >
              <option value="All">{t("All types", "সব ধরন")}</option>
              {allCategories.map(cat => <option key={cat} value={cat}>{cat}</option>)}
            </select>
          </div>
        </div>

        {/* ── Table ── */}
        <div className="overflow-x-auto w-full">
          <table className="w-full text-left border-collapse" style={{ minWidth: '680px' }}>
            <thead>
              <tr className={`text-xs font-semibold uppercase tracking-wider border-b ${isDarkMode ? 'text-slate-500 bg-slate-900 border-slate-800' : 'text-slate-400 bg-slate-50 border-slate-100'}`}>
                <th className="px-4 py-3 w-8 font-semibold">#</th>
                <th className="px-4 py-3 font-semibold">{t("Medicine", "ওষুধ")}</th>
                <th className="px-4 py-3 font-semibold">{t("Type", "ধরন")}</th>
                {currentUserRole === "ADMIN" && <th className="px-4 py-3 font-semibold">{t("Buy", "ক্রয়")}</th>}
                <th className="px-4 py-3 font-semibold">{t("Sell", "বিক্রয়")}</th>
                <th className="px-4 py-3 font-semibold">{t("Stock", "স্টক")}</th>
                <th className="px-4 py-3 font-semibold">{t("Alert", "সীমা")}</th>
                <th className="px-4 py-3 font-semibold">{t("Expiry", "মেয়াদ")}</th>
                {checkShouldRenderTabOption("rack_management") && <th className="px-4 py-3 font-semibold">{t("Rack", "র্যাক")}</th>}
                <th className="px-4 py-3 font-semibold text-center">{t("Actions", "কার্যক্রম")}</th>
              </tr>
            </thead>
            <tbody>
              {pagedMedicines.map((med, pageIndex) => {
                const index = (invPage - 1) * INV_PAGE_SIZE + pageIndex;
                const isEditing = editingId === med.id;
                const medLowAlert = med.lowStockAlert || activeThreshold;
                const lowStockFlag = med.stock <= medLowAlert && med.stock > 0;
                const expiredFlag = new Date(med.expire) < new Date();

                const stockBadgeClass = med.stock === 0
                  ? isDarkMode ? 'bg-red-950 text-red-400' : 'bg-red-50 text-red-500'
                  : lowStockFlag
                    ? isDarkMode ? 'bg-amber-950 text-amber-400' : 'bg-amber-50 text-amber-600'
                    : isDarkMode ? 'bg-slate-800 text-slate-400' : 'bg-slate-100 text-slate-500';

                const rowBgClass = expiredFlag
                  ? isDarkMode ? 'bg-red-950/20' : 'bg-red-50/40'
                  : lowStockFlag
                    ? isDarkMode ? 'bg-amber-950/20' : 'bg-amber-50/30'
                    : '';

                const rowDivider = isDarkMode ? 'border-slate-800' : 'border-slate-100';
                const rowHover = isDarkMode ? 'hover:bg-slate-800/40' : 'hover:bg-slate-50/70';

                return (
                  <tr
                    key={med.id}

                    className={`border-b transition-colors ${rowDivider} ${rowHover} ${rowBgClass}`}
                  >
                    {/* # */}
                    <td className={`px-4 py-3 text-xs font-mono ${isDarkMode ? 'text-slate-600' : 'text-slate-400'}`}>{index + 1}</td>

                    {/* Medicine name + generic */}
                    <td className="px-4 py-3">
                      {isEditing ? (
                        <input type="text" value={editFormData.name} onChange={e => handleEditFormChange("name", e.target.value)} className="px-2 py-1 rounded-lg border text-sm bg-transparent w-full outline-none" />
                      ) : (
                        <>
                          <span className={`block text-sm font-medium truncate max-w-[150px] ${isDarkMode ? 'text-white' : 'text-slate-800'}`}>{med.name}</span>
                          <span className={`text-xs truncate max-w-[150px] block mt-0.5 italic ${isDarkMode ? 'text-slate-600' : 'text-slate-400'}`}>{med.generic}</span>
                        </>
                      )}
                    </td>

                    {/* Type/Category */}
                    <td className="px-4 py-3">
                      {isEditing ? (
                        <select value={editFormData.category} onChange={e => handleEditFormChange("category", e.target.value)} className="p-1 rounded-lg border text-sm bg-transparent outline-none">
                          {allCategories.map(cat => <option key={cat} value={cat}>{cat}</option>)}
                        </select>
                      ) : (
                        <span className={`inline-flex items-center text-xs font-medium px-2.5 py-0.5 rounded-full border ${isDarkMode ? 'border-slate-700 text-slate-400 bg-slate-800' : 'border-slate-200 text-slate-500 bg-white'}`}>
                          {med.category}
                        </span>
                      )}
                    </td>

                    {/* Buy Price */}
                    {currentUserRole === "ADMIN" && (
                      <td className="px-4 py-3 font-mono text-sm">
                        {isEditing ? (
                          <input type="number" step="any" value={editFormData.buyPrice} onChange={e => handleEditFormChange("buyPrice", e.target.value)} className="px-1 py-0.5 rounded border text-sm bg-transparent w-16 outline-none" />
                        ) : (
                          <span className={isDarkMode ? 'text-slate-400' : 'text-slate-500'}>{med.buyPrice} {currencySymbol}</span>
                        )}
                      </td>
                    )}

                    {/* Sell Price */}
                    <td className="px-4 py-3 font-mono text-sm font-semibold text-indigo-500">
                      {isEditing ? (
                        <input type="number" step="any" value={editFormData.price} onChange={e => handleEditFormChange("price", e.target.value)} className="px-1 py-0.5 rounded border text-sm bg-transparent w-16 outline-none" />
                      ) : (
                        <span>{med.price} {currencySymbol}</span>
                      )}
                    </td>

                    {/* Stock */}
                    <td className="px-4 py-3">
                      {isEditing ? (
                        <input type="number" value={editFormData.stock} onChange={e => handleEditFormChange("stock", e.target.value)} className="px-1 py-0.5 rounded border text-sm bg-transparent w-16 outline-none" />
                      ) : (
                        <span className={`inline-block font-mono text-xs font-semibold px-2.5 py-1 rounded-md ${stockBadgeClass}`}>
                          {med.stock}
                        </span>
                      )}
                    </td>

                    {/* Low Alert */}
                    <td className="px-4 py-3 font-mono text-xs">
                      {isEditing ? (
                        <input type="number" value={editFormData.lowStockAlert || activeThreshold} onChange={e => handleEditFormChange("lowStockAlert", e.target.value)} className="px-1 py-0.5 rounded border text-sm bg-transparent w-14 outline-none" />
                      ) : (
                        <span className={isDarkMode ? 'text-amber-500/70' : 'text-amber-500'}>{medLowAlert}</span>
                      )}
                    </td>

                    {/* Expiry */}
                    <td className="px-4 py-3 font-mono text-xs">
                      {isEditing ? (
                        <input type="date" value={editFormData.expire} onChange={e => handleEditFormChange("expire", e.target.value)} className="p-0.5 rounded border text-sm bg-transparent outline-none" />
                      ) : (
                        <span className={expiredFlag ? 'text-red-500 font-semibold' : isDarkMode ? 'text-slate-600' : 'text-slate-400'}>{med.expire}</span>
                      )}
                    </td>

                    {/* Rack */}
                    {checkShouldRenderTabOption("rack_management") && (
                      <td className="px-4 py-3">
                        {isEditing ? (
                          <input type="text" value={editFormData.rack} onChange={e => handleEditFormChange("rack", e.target.value)} className="px-1 py-0.5 rounded border text-sm bg-transparent w-14 outline-none" />
                        ) : (
                          <span className={`text-xs font-mono px-2 py-0.5 rounded border ${isDarkMode ? 'border-slate-700 text-slate-500 bg-slate-800' : 'border-slate-200 text-slate-500 bg-slate-50'}`}>{med.rack}</span>
                        )}
                      </td>
                    )}

                    {/* Actions */}
                    <td className="px-4 py-3 text-center">
                      {isEditing ? (
                        <div className="flex gap-1.5 justify-center">
                          <button onClick={() => saveEditedMedicine(med.id)} className="bg-emerald-500 hover:bg-emerald-600 text-white text-xs font-semibold px-3 py-1.5 rounded-lg transition">
                            {t("Save", "সেভ")}
                          </button>
                          <button onClick={() => { closeEdit(); setEditingId(null); }} className={`text-xs font-semibold px-3 py-1.5 rounded-lg transition ${isDarkMode ? 'bg-slate-700 text-slate-300 hover:bg-slate-600' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'}`}>
                            {t("Cancel", "বাতিল")}
                          </button>
                        </div>
                      ) : (
                        <div className="flex gap-1.5 justify-center">
                          <button
                            onClick={() => startEditing(med)}
                            title={t("Edit", "সম্পাদনা")}
                            className={`w-7 h-7 flex items-center justify-center rounded-lg border transition ${isDarkMode ? 'border-slate-700 text-slate-500 hover:border-indigo-600 hover:text-indigo-400 hover:bg-indigo-950' : 'border-slate-200 text-slate-400 hover:border-indigo-300 hover:text-indigo-500 hover:bg-indigo-50'}`}
                          >
                            <svg width="13" height="13" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" /><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" /></svg>
                          </button>
                          {currentUserRole === "ADMIN" && (
                            <button
                              onClick={() => deleteMedicine(med.id)}
                              title={t("Delete", "মুছুন")}
                              className={`w-7 h-7 flex items-center justify-center rounded-lg border transition ${isDarkMode ? 'border-slate-700 text-slate-500 hover:border-red-700 hover:text-red-400 hover:bg-red-950' : 'border-slate-200 text-slate-400 hover:border-red-200 hover:text-red-500 hover:bg-red-50'}`}
                            >
                              <svg width="13" height="13" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><polyline points="3 6 5 6 21 6" /><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6" /><path d="M10 11v6M14 11v6" /><path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2" /></svg>
                            </button>
                          )}
                        </div>
                      )}
                    </td>
                  </tr>
                );
              })}
              {filteredMedicines.length === 0 && (
                <tr>
                  <td colSpan={12} className={`text-center py-14 text-sm ${isDarkMode ? 'text-slate-600' : 'text-slate-400'}`}>
                    <svg className="mx-auto mb-2 w-8 h-8 opacity-30" fill="none" stroke="currentColor" strokeWidth="1.5" viewBox="0 0 24 24"><circle cx="11" cy="11" r="8" /><path d="m21 21-4.35-4.35" /></svg>
                    {t("No medicines found.", "কোনো ওষুধ পাওয়া যায়নি।")}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* ── Pagination ── */}
        {filteredMedicines.length > INV_PAGE_SIZE && (
          <div className={`flex items-center justify-between px-4 py-3 border-t text-xs ${isDarkMode ? 'border-slate-800 text-slate-600' : 'border-slate-100 text-slate-400'}`}>
            <span>{t("Page", "পাতা")} {invPage} / {invTotalPages} — {filteredMedicines.length} {t("items", "টি আইটেম")}</span>
            <div className="flex gap-2">
              <button
                onClick={() => setInvPage(p => Math.max(1, p - 1))}
                disabled={invPage === 1}
                className={`flex items-center gap-1 px-3 py-1.5 rounded-lg border font-medium disabled:opacity-30 transition ${isDarkMode ? 'border-slate-700 text-slate-400 hover:bg-slate-800' : 'border-slate-200 text-slate-500 hover:bg-slate-50'}`}
              >
                ← {t("Prev", "আগে")}
              </button>
              <button
                onClick={() => setInvPage(p => Math.min(invTotalPages, p + 1))}
                disabled={invPage === invTotalPages}
                className={`flex items-center gap-1 px-3 py-1.5 rounded-lg border font-medium disabled:opacity-30 transition ${isDarkMode ? 'border-slate-700 text-slate-400 hover:bg-slate-800' : 'border-slate-200 text-slate-500 hover:bg-slate-50'}`}
              >
                {t("Next", "পরে")} →
              </button>
            </div>
          </div>
        )}

      </div>
    </div>
  );
}
