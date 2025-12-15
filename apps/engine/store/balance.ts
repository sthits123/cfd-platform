interface assetbalance{
  decimal:number,
  balance:bigint
}

export interface userbalance{
	email:string,
	sol:assetbalance,
	btc:assetbalance,
	usdc:assetbalance,
	eth:assetbalance
}

export const userBalances=new Map<string,userbalance>();

export function initializeBalance(email:string){

	 const defaultbalance:userbalance={
		email,
		sol:{
			decimal:6,
			balance:BigInt(0),
		},
		btc:{
			decimal:4,
			balance:BigInt(0)
		},
		usdc:{
			decimal:2,
			balance:BigInt(500000)
		},
		eth:{
			decimal:6,
			balance:BigInt(0)
		}

	 }
     userBalances.set("email",defaultbalance)
	 
	 return defaultbalance
}


export function getUserBalance(email:string){
	if(!userBalances.get(email)){
	  return	initializeBalance(email)
	}
	return userBalances.get(email)
	
}

export function updateUserBalance(email:string,balance:userbalance):userbalance{
	userBalances.set(email,balance);
	return balance;
}