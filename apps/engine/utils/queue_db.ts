import {redis} from '../redis'

const QUEUE_NAME= "db_operations_queue";

export async function queueDbOperation(operation:string,data:any){
  try{
	await redis.xadd(QUEUE_NAME,'*','operation',operation,'data',data);
  }
  catch(err){
	console.log(err)
  }
}


