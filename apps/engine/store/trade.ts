export type Asset ='SOL' | 'ETH' | 'BTC' | 'ETH';

export interface Trade{
	orderId:string,
	email:string,
	asset:Asset,
	type:'long'| 'short'
	margin:bigint,
	slippage:number,
	leverage:number,
	entryprice:bigint,
	status:'open' | 'closed',
	timestamp:number,
	liquidationPrice?:bigint

}

export const trades=new Map<string,Trade>();

export function createTrade(trade:Trade){
	trades.set(trade.orderId,trade)
	return trade
}

export function getTrade(orderId:string){
	return trades.get(orderId)
}

export function closeTrade(orderId:string){
	const trade=trades.get(orderId);
	if(trade){
		trade.status='closed';
		trades.set(orderId,trade);
	}
	return trade;
}