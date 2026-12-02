import { useState, useEffect } from "react";
import { Spinner } from "../../../../shared/design-system/components/Spinner";
import styles from "./ConfirmInward.module.css";
import {
  getWarehouseById,
  getSupplierById,
  getInventoryItems,
} from "../../api/supplierWarehouseService";
import { createInward } from "../../api/inwardService";

const url = import.meta.env.VITE_BASEAPI;

export default function ConfirmInward({ payload, back, complete }) {
  const [supplier, setSupplier] = useState({});
  const [warehouse, setWarehouse] = useState({});
  const [inwardStockTable, setInwardStockTable] = useState({});
  const [_error, setError] = useState({});
  const [showSpinner, setShowSpinner] = useState(false);

  useEffect(() => {
    async function getWarehouse() {
      const warehouse_id = parseInt(payload.warehouse_id);

      if (!warehouse_id) {
        setError({ warehouse: "Warehouse is not selected" });
        return;
      }

      try {
        const json = await getWarehouseById(warehouse_id);
        setWarehouse(json);
      } catch {
        setError({ warehouse: "Could not fetch the warehouse details" });
      }
    }

    getWarehouse();
  }, [payload.warehouse_id]);

  useEffect(() => {
    async function getSupplier() {
      const supplier_id = payload.supplier_id;

      if (!supplier_id) {
        setError({ supplier: "Supplier is not selected" });
        return;
      }

      try {
        const json = await getSupplierById(supplier_id);
        setSupplier(json);
      } catch {
        setError({ supplier: "Could not fetch the supplier details" });
      }
    }

    getSupplier();
  }, [payload.supplier_id]);

  useEffect(() => {
    fetchProductDetails();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function fetchProductDetails() {
    Object.keys(payload.usku_ids ?? []).map(async (uskuId) => {
      try {
        const items = await getInventoryItems(uskuId);
        setInwardStockTable((prev) => ({ ...prev, [uskuId]: items[0] }));
      } catch {
        setError({ usku_id: "Could not fetch selected item details" });
      }
    });
  }

  async function sendCreateInwardRequest() {
    setShowSpinner(true);
    try {
      const data = await createInward(payload);
      complete(data["inward-id"]);
    } catch {
      setError({ request: "Could not create the inward" });
    } finally {
      setShowSpinner(false);
    }
  }

    return (
        <div className={styles.mainContainer} style={{anchorName: "--conf-window"}}>
            <h1 className={styles.heading}>Review Inward</h1>

            <div className={styles.block}>
                <h2 className={styles.sectionTag}>Shipment</h2>

                <div className={styles.sector}>
                    <div className={styles.section}>
                        <h3>Shipment Reference No. : </h3>
                        <p>{payload.shipment ? payload.shipment["shipment-ref"] : ""}</p>
                    </div>

                    <div className={styles.section}>
                        <h3>Vehicle No. : </h3>
                        <p>{payload.shipment ? payload.shipment["vehicle-no"] : ""}</p>
                    </div>

                    <div className={styles.section}>
                        <h3>Transporter : </h3>
                        <p>{payload.shipment ? payload.shipment["transporter"] : ""}</p>
                    </div>

                    <div className={styles.section}>
                        <h3>Challan No. : </h3>
                        <p>{payload.shipment ? payload.shipment["challan"] : ""}</p>
                    </div>

                    <div className={styles.section}>
                        <h3>Arrival Date : </h3>
                        <p>{payload.shipment ? payload.shipment["arrival-date"] : ""}</p>
                    </div>
                </div>
            </div>

            <div className={styles.block}>
                <h2 className={styles.sectionTag}>Supplier</h2>

                <div className={styles.sector}>
                    <div className={styles.section}>
                        <h3>Name : </h3>
                        <p>{supplier.name}</p>
                    </div>

                    <div className={styles.section}>
                        <h3>Contact Number : </h3>
                        <p>{supplier.number}</p>
                    </div>

                    <div className={styles.section}>
                        <h3>Email : </h3>
                        <p>{supplier.email}</p>
                    </div>

                    <div className={styles.section}>
                        <h3>Address : </h3>

                        <p>
                            {(supplier.address?.house ?? "") + ", " +
                                (supplier.address?.street ?? "") + ", " +
                                (supplier.address?.locality ?? "") + ", " +
                                (supplier.address?.city ?? "") + ", " +
                                (supplier.address?.state ?? "") + ", " +
                                (supplier.address?.pincode ?? "")}
                        </p>
                    </div>
                </div>
            </div>


            <div className={styles.block}>
                <h2 className={styles.sectionTag}>Warehouse</h2>

                <div className={styles.sector}>
                    <div className={styles.section}>
                        <h3>Name : </h3>
                        <p>{warehouse.name}</p>
                    </div>

                    <div className={styles.section}>
                        <h3>Contact Number : </h3>
                        <p>{warehouse.number}</p>
                    </div>

                    <div className={styles.section}>
                        <h3>Email : </h3>
                        <p>{warehouse.email}</p>
                    </div>

                    <div className={styles.section}>
                        <h3>Address : </h3>
                        <p>{warehouse.address&& `${warehouse.address.house}, ${warehouse.address. street},
                        ${warehouse.address.locality}, ${warehouse.address.city}, ${warehouse.address.state},
                        ${warehouse.address.pincode}`}</p>
                    </div>
                </div>
            </div>


            <table className={styles.tbInv}>
                <thead className={styles.theadInv}>
                    <tr>
                        <th>Image</th>
                        <th>SKU ID</th>
                        <th>Product Title</th>
                        <th>Product Type</th>
                        <th>Current Stock</th>
                        <th>Expected Stock</th>
                        <th>Unit of Measurement</th>
                        <th>PO Number</th>
                    </tr>
                </thead>

                <tbody className={styles.tbodyInv}>
                    {
                        payload.usku_ids ? Object.keys(payload.usku_ids).map((usku_id) => {
                            return (<tr key={usku_id}>
                                <td>
                                    <div style={{ "display": "flex", "justifyContent": "center", "alignItems": "center" }}>
                                        <img src={`${inwardStockTable[usku_id] ? `${url}${JSON.parse(inwardStockTable[usku_id].image_url).webp_card}` : null}`} alt="product image" height={"100px"} />
                                    </div>
                                </td>
                                <td>{inwardStockTable[usku_id] ? inwardStockTable[usku_id].sku_id : null}</td>
                                <td>{inwardStockTable[usku_id] ? inwardStockTable[usku_id].product_title : null}</td>
                                <td>{inwardStockTable[usku_id] ? inwardStockTable[usku_id].product_type : null}</td>
                                <td>{inwardStockTable[usku_id] ? inwardStockTable[usku_id].product_stock : null}</td>
                                <td>{payload.usku_ids[usku_id].exp_stock}</td>
                                <td>{payload.usku_ids[usku_id].uom}</td>
                                <td>{payload.usku_ids[usku_id].po}</td>
                            </tr>
                            )
                        }) : null
                    }
                </tbody>
            </table>

            <div className={styles.buttons}>
                <button className={styles.backBttn} onClick={back}>Back</button>
                <button className={styles.confirmBttn} onClick={sendCreateInwardRequest}>Confirm</button>
            </div>

            {showSpinner && <Spinner style={{positionAnchor: "--conf-window", top: "anchor(0)", left: "anchor(0)"}}/>}
        </div>
    )
}