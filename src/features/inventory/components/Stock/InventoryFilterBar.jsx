
import { useState, useRef, useEffect } from "react";
import styles from "../../inventory.Inventory.module.css";
import { Button, SearchInput, FilterTabs } from "../../../../shared/design-system";

function FilterDropdown({ label, options, onChange }) {
  const [open, setOpen] = useState(false);
  const [selected, setSelected] = useState("");
  const ref = useRef(null);

  useEffect(() => {
    function handleOutside(e) {
      if (ref.current && !ref.current.contains(e.target)) setOpen(false);
    }
    if (open) document.addEventListener("mousedown", handleOutside);
    return () => document.removeEventListener("mousedown", handleOutside);
  }, [open]);

  function handleSelect(value) {
    setSelected(value);
    setOpen(false);
    onChange?.(label, value);
  }

  const displayLabel = selected
    ? options.find((o) => o.value === selected)?.label ?? label
    : `${label} (All)`;

  return (
    <div ref={ref} style={{ position: "relative", display: "inline-block" }}>
      <button
        type="button"
        className={styles.filterDropdownBtn}
        style={{ paddingRight: "28px" }}
        onClick={() => setOpen((v) => !v)}
        aria-haspopup="listbox"
        aria-expanded={open}
      >
        {displayLabel}
      </button>

      <svg
        style={{
          position: "absolute",
          right: "10px",
          top: "50%",
          transform: `translateY(-50%) rotate(${open ? "180deg" : "0deg"})`,
          pointerEvents: "none",
          color: "#64748b",
          transition: "transform 0.15s ease",
        }}
        width="10" height="10" viewBox="0 0 24 24"
        fill="none" stroke="currentColor" strokeWidth="2.5"
        aria-hidden="true"
      >
        <path d="M6 9l6 6 6-6" />
      </svg>

      {open && (
        <div className={styles.filterDropdownMenu} role="listbox">
          <div
            className={`${styles.filterDropdownItem} ${selected === "" ? styles.filterDropdownItemActive : ""}`}
            role="option"
            aria-selected={selected === ""}
            onClick={() => handleSelect("")}
          >
            {label} (All)
          </div>

          {options.map((opt) => (
            <div
              key={opt.value}
              className={`${styles.filterDropdownItem} ${selected === opt.value ? styles.filterDropdownItemActive : ""}`}
              role="option"
              aria-selected={selected === opt.value}
              onClick={() => handleSelect(opt.value)}
            >
              {opt.label}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default function InventoryFilterBar({
  tabs = [],
  activeTab,
  onTabChange,
  dropdowns = [],
  onDropdownChange,
  searchValue = "",
  searchPlaceholder = "Search…",
  onSearchChange,
  onExport,
  rightSlot,
}) {
  return (
    <div className={styles.topNav}>

      <div className={styles.filterTabs} role="group" aria-label="Filter options">

        <FilterTabs
          variant="pill"
          size="sm"
          tabs={tabs}
          activeTab={activeTab}
          onChange={onTabChange}
        />

        {dropdowns.map((dd) => (
          <FilterDropdown
            key={dd.label}
            label={dd.label}
            options={dd.options}
            onChange={onDropdownChange}
          />
        ))}
      </div>

      <div className={styles.actionGroup}>

        <SearchInput
          size="sm"
          placeholder={searchPlaceholder}
          value={searchValue}
          onChange={(e) => onSearchChange?.(e.target.value)}
          onClear={() => onSearchChange?.("")}
        />

        <Button
          variant="secondary"
          size="sm"
          className={styles.btnExport}
          title="Export"
          onClick={onExport}
          leftIcon={
            <svg
              width="14" height="14" viewBox="0 0 24 24"
              fill="none" stroke="currentColor"
              strokeWidth={2} strokeLinecap="round" strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
            </svg>
          }
        >
          Export
        </Button>

        {rightSlot}
      </div>

    </div>
  );
}

