import {trades} from '../store/trade';
import { calculatePnL } from './calculatepnl';
import {type Asset} from '../store/asset_price';
import { latestAssetPrices} from '../store/asset_price';

export function checkliquidation(asset:Asset,currentPrice:bigint){
    for(const [orderId, trade]  of trades) {
		if (trade.asset === asset && trade.status === 'open') {
			const pnlResult = calculatePnL(
				trade.type,
				trade.entryprice,
				currentPrice,
				trade.margin,
				trade.leverage,
				latestAssetPrices[asset].decimals,
				trade.liquidationPrice
			);
	
			if(pnlResult.isLiquidated) {
				console.log(`Auto liquidation trade ${orderId}`);
	
				trade.status = 'closed';
	
				
			}
		}
		}
}