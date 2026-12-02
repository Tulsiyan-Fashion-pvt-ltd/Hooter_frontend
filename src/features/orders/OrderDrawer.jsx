import React from "react";
import styles from "./Orders.module.css";
import { Drawer, Button } from "../../shared/design-system";

export default function OrderDrawer({ order, onClose }) {
  if (!order) return null;

  return (
    <Drawer
      inline
      isOpen={Boolean(order)}
      onClose={onClose}
      title={order.id}
      subtitle={`${order.channel} · ${order.priority}`}
      className={styles.drawer}
      headerClassName={styles.drawerHeader}
    >
      <Button
        variant="primary"
        size="md"
        fullWidth
        className={styles.processBtn}
      >
        {order.status === "Delivered"
          ? "View delivery details →"
          : order.status === "Shipped"
          ? "Track shipment →"
          : order.status === "Ready to ship"
          ? "Print shipping label →"
          : "Process this order →"}
      </Button>

      <div className={styles.drawerSection}>
        <h3 className={styles.sectionTitle}>Order Info</h3>
        <div className={styles.infoGrid}>
          <div className={styles.infoItem}>
            <span className={styles.infoLabel}>Placed On</span>
            <span className={styles.infoValue}>{order.placedOn}</span>
          </div>
          <div className={styles.infoItem}>
            <span className={styles.infoLabel}>Channel</span>
            <span className={styles.infoValue}>{order.channel}</span>
          </div>
          <div className={styles.infoItem}>
            <span className={styles.infoLabel}>Delivery Type</span>
            <span className={styles.infoValue}>{order.deliveryType}</span>
          </div>
          <div className={styles.infoItem}>
            <span className={styles.infoLabel}>Payment Mode</span>
            <span className={styles.infoValue}>{order.paymentMode}</span>
          </div>
          <div className={styles.infoItem}>
            <span className={styles.infoLabel}>Expected Delivery</span>
            <span className={styles.infoValue}>{order.expectedDelivery}</span>
          </div>
          <div className={styles.infoItem}>
            <span className={styles.infoLabel}>Courier · AWB</span>
            <span className={styles.infoValue}>{order.courierAwb}</span>
          </div>
        </div>
      </div>

      <div className={styles.drawerSection}>
        <h3 className={styles.sectionTitle}>Fulfillment Timeline</h3>
        <div className={styles.timeline}>
          <div className={styles.timelineStep}>
            <div
              className={`${styles.timelineLine} ${
                order.timelineStage >= 2 ? styles.timelineLineActive : ""
              }`}
            />
            <div className={`${styles.timelineDot} ${styles.timelineDotActive}`} />
            <div className={styles.timelineContent}>
              <p className={styles.timelineStepTitle}>Order placed</p>
              <p className={styles.timelineStepSub}>Completed</p>
            </div>
          </div>

          <div className={styles.timelineStep}>
            <div
              className={`${styles.timelineLine} ${
                order.timelineStage >= 3 ? styles.timelineLineActive : ""
              }`}
            />
            <div
              className={`${styles.timelineDot} ${
                order.timelineStage >= 2 ? styles.timelineDotActive : ""
              }`}
            />
            <div className={styles.timelineContent}>
              <p className={styles.timelineStepTitle}>Confirmed & packed</p>
              <p className={styles.timelineStepSub}>
                {order.timelineStage >= 2 ? "Completed" : "Pending"}
              </p>
            </div>
          </div>

          <div className={styles.timelineStep}>
            <div
              className={`${styles.timelineLine} ${
                order.timelineStage >= 4 ? styles.timelineLineActive : ""
              }`}
            />
            <div
              className={`${styles.timelineDot} ${
                order.timelineStage >= 3 ? styles.timelineDotActive : ""
              }`}
            />
            <div className={styles.timelineContent}>
              <p className={styles.timelineStepTitle}>Shipped</p>
              <p className={styles.timelineStepSub}>
                {order.timelineStage >= 3 ? "Completed" : "Pending"}
              </p>
            </div>
          </div>

          <div className={styles.timelineStep}>
            <div
              className={`${styles.timelineDot} ${
                order.timelineStage >= 4 ? styles.timelineDotActive : ""
              }`}
            />
            <div className={styles.timelineContent}>
              <p className={styles.timelineStepTitle}>Delivered</p>
              <p className={styles.timelineStepSub}>
                {order.timelineStage >= 4 ? "Completed" : "Pending"}
              </p>
            </div>
          </div>
        </div>
      </div>

      <div className={styles.drawerSection}>
        <h3 className={styles.sectionTitle}>Items ({order.items.length})</h3>
        <div className={styles.itemsList}>
          {order.items.map((item, idx) => (
            <div key={idx} className={styles.itemCard}>
              <div
                className={styles.itemSwatch}
                style={{ backgroundColor: item.color }}
              />
              <div className={styles.itemInfo}>
                <p className={styles.itemName} title={item.name}>
                  {item.name}
                </p>
                <p className={styles.itemSku}>
                  Qty {item.qty} · SKU {item.sku}
                </p>
              </div>
              <span className={styles.itemPrice}>{item.price}</span>
            </div>
          ))}
        </div>
      </div>

      <div className={styles.drawerSection}>
        <h3 className={styles.sectionTitle}>Shipping Address</h3>
        <div className={styles.addressCard}>
          <span className={styles.addressName}>{order.address.name}</span>
          <span>{order.address.line1}</span>
          <span>{order.address.line2}</span>
          <span>{order.address.phone}</span>
        </div>
      </div>
    </Drawer>
  );
}
