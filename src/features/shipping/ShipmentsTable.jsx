import React, { useMemo } from "react";
import styles from "./Shipping.module.css";
import { DataTable, StatusBadge } from "../../shared/design-system";
import { getSlaStyle } from "./shippingMocks";

export default function ShipmentsTable({
  shipments,
  selectedIds,
  onToggleSelectAll,
  onToggleRow,
}) {
  const allSelected =
    shipments.length > 0 && shipments.every((s) => selectedIds.has(s.id));

  const columns = useMemo(
    () => [
      {
        key: "orderId",
        header: "ORDER",
        className: styles.tdOrder,
        headerClassName: styles.thOrder,
        render: (_val, item) => (
          <>
            <span className={styles.orderId}>{item.orderId}</span>
            <span className={styles.channelRef}>{item.channelRef}</span>
          </>
        ),
      },
      {
        key: "customer",
        header: "CUSTOMER",
        className: styles.tdCustomer,
        headerClassName: styles.thCustomer,
        render: (_val, item) => (
          <div className={styles.customerCell}>
            <div
              className={styles.customerAvatar}
              style={{ background: item.customer.avatarBg }}
            >
              {item.customer.initials}
            </div>
            <div className={styles.customerInfo}>
              <span className={styles.customerName}>{item.customer.name}</span>
              <span className={styles.customerLoc}>{item.customer.location}</span>
            </div>
          </div>
        ),
      },
      {
        key: "channel",
        header: "CHANNEL / COURIER",
        className: styles.tdChannel,
        headerClassName: styles.thChannel,
        render: (_val, item) => (
          <div className={styles.channelCell}>
            <div className={styles.channelRow}>
              <span
                className={styles.statusDotSmall}
                style={{ background: item.channel.dotColor }}
              />
              <span className={styles.channelName}>{item.channel.name}</span>
            </div>
            <span className={styles.courierName}>{item.channel.courier}</span>
          </div>
        ),
      },
      {
        key: "awb",
        header: "AWB",
        className: styles.tdAwb,
        headerClassName: styles.thAwb,
        render: (_val, item) => <span className={styles.awbCode}>{item.awb}</span>,
      },
      {
        key: "payment",
        header: "PAYMENT",
        className: styles.tdPayment,
        headerClassName: styles.thPayment,
        render: (_val, item) => (
          <div className={styles.paymentCell}>
            <div className={styles.paymentTop}>
              <span className={styles.paymentType}>{item.payment.type}</span>
              {item.payment.type === "Prepaid" && (
                <span className={styles.paymentAmt}>{item.payment.amount}</span>
              )}
            </div>
            {item.payment.sub && (
              <span className={styles.paymentSub}>
                <span className={styles.strikeAmt}>{item.payment.amount}</span>{" "}
                {item.payment.sub}
              </span>
            )}
          </div>
        ),
      },
      {
        key: "status",
        header: "STATUS",
        className: styles.tdStatus,
        headerClassName: styles.thStatus,
        render: (_val, item) => <StatusBadge status={item.status} size="sm" />,
      },
      {
        key: "location",
        header: "LOCATION / LAST SCAN",
        className: styles.tdLocation,
        headerClassName: styles.thLocation,
        render: (_val, item) => (
          <div className={styles.locationCell}>
            <span className={styles.locationHub}>{item.location.hub}</span>
            <span className={styles.locationScan}>{item.location.scan}</span>
          </div>
        ),
      },
      {
        key: "sla",
        header: "SLA",
        className: styles.tdSla,
        headerClassName: styles.thSla,
        render: (_val, item) => {
          const slaColor = getSlaStyle(item.sla.type);
          return (
            <span className={styles.slaBadge} style={{ color: slaColor }}>
              {item.sla.text}
            </span>
          );
        },
      },
      {
        key: "codRecon",
        header: "COD / RECON",
        className: styles.tdCodRecon,
        headerClassName: styles.thCodRecon,
        render: (_val, item) => (
          <span className={styles.reconText}>{item.codRecon}</span>
        ),
      },
    ],
    []
  );

  return (
    <DataTable
      columns={columns}
      data={shipments}
      rowKey="id"
      selectable
      allSelected={allSelected}
      selectedRowKeys={selectedIds}
      onSelectRow={(id) => onToggleRow(id)}
      onSelectAll={onToggleSelectAll}
      emptyMessage="No shipments found matching the selected filter."
    />
  );
}
