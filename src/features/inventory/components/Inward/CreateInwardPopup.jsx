import { useState, Activity } from "react";
import styles from './CreateInwardPopup.module.css';
import { useNavigate } from "react-router-dom";

import ItemsSelector from './InwardItemsSelector';
import InwardInfoCollector from './InwardInfoCollector';
import ConfirmInward from './ConfirmInward';

export default function CreateInwardPopup({close, complete}){
    const [inward, setInward] = useState({});

    const [showItemsSelector, setShowItemsSelector] = useState(true);
    const [showInwardInfo, setShowInwardInfo] = useState(false);
    const [showReview, setShowReview] = useState(false);
    const navigate = useNavigate();

    function confProduct(inward){
        setInward({"usku_ids": inward});
        setShowInwardInfo(true);
        setShowItemsSelector(false);
    }

    function mergeInwardInfo(info){
        setInward((prev)=>({...prev, ...info}));
        setShowInwardInfo(false);
        setShowReview(true);
    }

    function stepBack(){
        setShowInwardInfo(false);
        setShowItemsSelector(true);
    }

    function backFromReview(){
        setShowReview(false);
        setShowInwardInfo(true);
    }

    function completeInwardCreation(inwardId){
        navigate(`/inventory/inward/entry?id=${inwardId}`);
        complete(inwardId);
        close();
    }

    return(
        <div className={styles.popupGlobalScreen}>
            <div className={styles.popupBody}>
                <button className={styles.close} onClick={close}>X</button>
                <div className={styles.displayBox}>

                <Activity mode={showItemsSelector === true? "visible": "hidden"}>
                    <ItemsSelector onSubmit={confProduct}/>
                </Activity>

                <Activity mode={showInwardInfo===true? "visible": "hidden"}>
                    <InwardInfoCollector onSubmit={mergeInwardInfo} back={stepBack}/>
                </Activity>

                <Activity mode={showReview===true? "visible": "hidden"}>
                    <ConfirmInward payload={inward} back={backFromReview} complete={completeInwardCreation}/>
                </Activity>
                
                </div>
            </div>
        </div>
    )
}