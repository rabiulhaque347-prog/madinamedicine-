"use client";
/* eslint-disable @typescript-eslint/no-explicit-any */
import React from 'react';
import { Icon } from '../icons';
import { SearchBox, allCategories } from '../shared';
import type { Shop } from '../useShop';

export default function Inventory({ shop }: { shop: Shop }) {
  const { t, filteredMedicines, setSearchTerm, selectedCategory, setSelectedCategory, currentUserRole, checkShouldRenderTabOption, pagedMedicines, invPage, INV_PAGE_SIZE, editingId, activeThreshold, editFormData, handleEditFormChange, currencySymbol, saveEditedMedicine, closeEdit, setEditingId, startEditing, deleteMedicine, invTotalPages, setInvPage } = shop;
  return (
    <div className="flex flex-col gap-4">
      <div className="rounded-2xl border overflow-hidden bg-surface border-line">

        {/* ── Toolbar ── */}
        <div className="flex items-center justify-between gap-3 px-4 py-3 border-b flex-wrap border-line">
          <div className="flex items-center gap-2.5">
            <span className="text-xs font-semibold text-mute">
              {t("Stock List", "স্টক তালিকা")}
            </span>
            <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-tint text-ink">
              {filteredMedicines.length}
            </span>
          </div>
          <div className="flex items-center gap-2">
            <div className="relative">
              <svg className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 pointer-events-none text-mute" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><circle cx="11" cy="11" r="8" /><path d="m21 21-4.35-4.35" /></svg>
              <SearchBox
                onSearch={setSearchTerm}
                placeholder={t("Search...", "খুঁজুন...")}
                className="!pl-9 w-56 max-sm:w-full"
              />
            </div>
            <select
              value={selectedCategory}
              onChange={e => setSelectedCategory(e.target.value)}
              className="cursor-pointer"
            >
              <option value="All">{t("All types", "সব ধরন")}</option>
              {allCategories.map(cat => <option key={cat} value={cat}>{cat}</option>)}
            </select>
          </div>
        </div>

        {/* ── Table ── */}
        <div className="overflow-x-auto w-full max-sm:px-4">
          <table className="w-full text-left border-collapse stack" style={{ minWidth: '680px' }}>
            <thead>
              <tr className="text-xs font-semibold border-b text-mute border-line">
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
                  ? 'bg-bad-soft text-bad'
                  : lowStockFlag
                    ? 'bg-warn-soft text-warn'
                    : 'bg-tint text-mute';

                const rowBgClass = '';

                const rowDivider = 'border-line';
                const rowHover = 'hover:bg-tint';

                return (
                  <tr
                    key={med.id}

                    className={`border-b transition-colors ${rowDivider} ${rowHover} ${rowBgClass}`}
                  >
                    {/* # */}
                    <td className="px-4 py-3 text-xs tnum text-mute k-no">{index + 1}</td>

                    {/* Medicine name + generic */}
                    <td className="px-4 py-3 k-name">
                      {isEditing ? (
                        <input type="text" value={editFormData.name} onChange={e => handleEditFormChange("name", e.target.value)} className="w-full" />
                      ) : (
                        <>
                          <span className="block text-sm font-medium truncate max-w-[260px] text-ink">{med.name}</span>
                          <span className="text-xs truncate max-w-[260px] block mt-0.5 text-mute">{med.generic}</span>
                        </>
                      )}
                    </td>

                    {/* Type/Category */}
                    <td data-l={t("Type", "ধরন")} className="px-4 py-3">
                      {isEditing ? (
                        <select value={editFormData.category} onChange={e => handleEditFormChange("category", e.target.value)}>
                          {allCategories.map(cat => <option key={cat} value={cat}>{cat}</option>)}
                        </select>
                      ) : (
                        <span className="inline-flex items-center text-xs font-medium px-2.5 py-0.5 rounded-full border border-line text-mute bg-surface">
                          {med.category}
                        </span>
                      )}
                    </td>

                    {/* Buy Price */}
                    {currentUserRole === "ADMIN" && (
                      <td data-l={t("Buy", "ক্রয়")} className="px-4 py-3 tnum text-sm">
                        {isEditing ? (
                          <input type="number" step="any" value={editFormData.buyPrice} onChange={e => handleEditFormChange("buyPrice", e.target.value)} className="w-16" />
                        ) : (
                          <span className="text-mute">{med.buyPrice} {currencySymbol}</span>
                        )}
                      </td>
                    )}

                    {/* Sell Price */}
                    <td data-l={t("Sell", "বিক্রয়")} className="px-4 py-3 tnum text-sm font-semibold text-ink">
                      {isEditing ? (
                        <input type="number" step="any" value={editFormData.price} onChange={e => handleEditFormChange("price", e.target.value)} className="w-16" />
                      ) : (
                        <span>{med.price} {currencySymbol}</span>
                      )}
                    </td>

                    {/* Stock */}
                    <td data-l={t("Stock", "স্টক")} className="px-4 py-3">
                      {isEditing ? (
                        <input type="number" value={editFormData.stock} onChange={e => handleEditFormChange("stock", e.target.value)} className="w-16" />
                      ) : (
                        <span className={`inline-block tnum text-xs font-semibold px-2.5 py-1 rounded-md ${stockBadgeClass}`}>
                          {med.stock}
                        </span>
                      )}
                    </td>

                    {/* Low Alert */}
                    <td data-l={t("Alert", "সীমা")} className="px-4 py-3 tnum text-xs">
                      {isEditing ? (
                        <input type="number" value={editFormData.lowStockAlert || activeThreshold} onChange={e => handleEditFormChange("lowStockAlert", e.target.value)} className="w-14" />
                      ) : (
                        <span className="text-mute">{medLowAlert}</span>
                      )}
                    </td>

                    {/* Expiry */}
                    <td data-l={t("Expiry", "মেয়াদ")} className="px-4 py-3 tnum text-xs">
                      {isEditing ? (
                        <input type="date" value={editFormData.expire} onChange={e => handleEditFormChange("expire", e.target.value)} />
                      ) : (
                        <span className={expiredFlag ? 'text-bad font-semibold' : 'text-mute'}>{med.expire}</span>
                      )}
                    </td>

                    {/* Rack */}
                    {checkShouldRenderTabOption("rack_management") && (
                      <td data-l={t("Rack", "র্যাক")} className="px-4 py-3">
                        {isEditing ? (
                          <input type="text" value={editFormData.rack} onChange={e => handleEditFormChange("rack", e.target.value)} className="w-14" />
                        ) : (
                          <span className="text-xs tnum px-2 py-0.5 rounded-md border border-line text-mute bg-tint">{med.rack}</span>
                        )}
                      </td>
                    )}

                    {/* Actions */}
                    <td className="px-4 py-3 text-center k-act">
                      {isEditing ? (
                        <div className="flex gap-1.5 justify-center">
                          <button onClick={() => saveEditedMedicine(med.id)} className="btn btn-primary">
                            {t("Save", "সেভ")}
                          </button>
                          <button onClick={() => { closeEdit(); setEditingId(null); }} className="btn">
                            {t("Cancel", "বাতিল")}
                          </button>
                        </div>
                      ) : (
                        <div className="flex gap-1.5 justify-center">
                          <button
                            onClick={() => startEditing(med)}
                            title={t("Edit", "সম্পাদনা")}
                            aria-label={t("Edit", "সম্পাদনা")} className="btn btn-icon btn-sm"
                          >
                            <Icon name="edit" size={16} />
                          </button>
                          {currentUserRole === "ADMIN" && (
                            <button
                              onClick={() => deleteMedicine(med.id)}
                              title={t("Delete", "মুছুন")}
                              aria-label={t("Delete", "মুছুন")} className="btn btn-icon btn-sm hover:!text-bad"
                            >
                              <Icon name="trash" size={16} />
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
                  <td colSpan={12} className="text-center py-14 text-sm text-mute">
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
          <div className="flex items-center justify-between px-4 py-3 border-t text-xs border-line text-mute">
            <span>{t("Page", "পাতা")} {invPage} / {invTotalPages} — {filteredMedicines.length} {t("items", "টি আইটেম")}</span>
            <div className="flex gap-2">
              <button
                onClick={() => setInvPage(p => Math.max(1, p - 1))}
                disabled={invPage === 1}
                className="btn btn-sm"
              >
                ← {t("Prev", "আগে")}
              </button>
              <button
                onClick={() => setInvPage(p => Math.min(invTotalPages, p + 1))}
                disabled={invPage === invTotalPages}
                className="btn btn-sm"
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
