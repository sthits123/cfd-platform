interface PNL {
    pnl: number;
    isLiquidated: boolean
}

const usdcDecimals = 2;

export function calculatePnL(
    type: 'long' | 'short',
    entryPrice: bigint | number,
    currentPrice: bigint | number,
    margin: bigint | number,
    leverage: number,
    decimals: number,
    liquidationPrice?: bigint | number
): PNL {
     try {
    
        const entryPriceNormal = Number(entryPrice) / (10 ** decimals);
        const currentPriceNormal = Number(currentPrice) / (10 ** decimals);
        const marginNormal = Number(margin)/(10 ** usdcDecimals);
        const totalPosition = marginNormal * leverage;

       const assetAmount = totalPosition / entryPriceNormal;

     let finalLiquidationPrice: number;

            if (liquidationPrice !== undefined) {
            finalLiquidationPrice = Number(liquidationPrice) / (10 ** decimals);
        } else {
            let actualWithoutUserMargin;
            if (type === 'long') {
                actualWithoutUserMargin = totalPosition - marginNormal;
            } else {
                actualWithoutUserMargin = totalPosition + marginNormal;
            }
            finalLiquidationPrice = actualWithoutUserMargin / assetAmount;
        }

      let pnl:number = 0;
      let diff;
      let pnlNormal;
    if (type === 'long') {
        // completely liquidated
       if(currentPriceNormal <= finalLiquidationPrice) {
        pnl = -Number(margin)
       } else if(currentPriceNormal < entryPriceNormal && currentPriceNormal > finalLiquidationPrice) {
       
         diff = entryPriceNormal - currentPriceNormal;
         pnlNormal = -diff * assetAmount;
         pnl = Number(Math.round(pnlNormal * (10 ** usdcDecimals)));
       } else if(currentPriceNormal > entryPriceNormal && currentPriceNormal > finalLiquidationPrice)  {
        
        diff = currentPriceNormal - entryPriceNormal;
        pnlNormal = diff * assetAmount;
          pnl = Number(Math.round(pnlNormal * (10 ** usdcDecimals)));
       }
    } else {
        // completely liquidated
        if(currentPriceNormal>= finalLiquidationPrice) {
            pnl = -Number(margin);
        } else if (currentPriceNormal > entryPriceNormal && currentPriceNormal < finalLiquidationPrice) {
            // partial loss
            diff = currentPriceNormal - entryPriceNormal;
            pnlNormal = -diff * assetAmount;
             pnl = Number(Math.round(pnlNormal * (10 ** usdcDecimals)));
        } else if(currentPriceNormal < entryPriceNormal && currentPriceNormal < finalLiquidationPrice) {
            // profit
            diff = entryPriceNormal - currentPriceNormal;
            pnlNormal = diff * assetAmount;
             pnl = Number(Math.round(pnlNormal * (10 ** usdcDecimals)));
        }
    }

    const  isLiquidated = type === 'long' 
                ? currentPriceNormal <= finalLiquidationPrice
                : currentPriceNormal >=  finalLiquidationPrice
    
				return {pnl:pnl,isLiquidated:isLiquidated}
} catch(error) {
    console.log("Failed to calculate PNL: ",error);
    return {pnl:0,isLiquidated:false}
}
}