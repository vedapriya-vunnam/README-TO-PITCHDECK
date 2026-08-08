import algosdk
from algosdk.v2client import algod
from algosdk.transaction import AssetOptInTxn

ALGOD_ADDRESS = "https://testnet-api.algonode.cloud"
USDC_ASSET_ID = 10458941

MNEMONIC = "about custom steel either scrub buzz smile rule during still party utility speed burst name crime kite spike term abandon ill arrange marine abandon outer"

private_key = algosdk.mnemonic.to_private_key(MNEMONIC)
address = algosdk.account.address_from_private_key(private_key)

print("Wallet:", address)

client = algod.AlgodClient("", ALGOD_ADDRESS)

params = client.suggested_params()

txn = AssetOptInTxn(
    sender=address,
    sp=params,
    index=USDC_ASSET_ID
)

signed_txn = txn.sign(private_key)

tx_id = client.send_transaction(signed_txn)

print("Opt-in transaction:", tx_id)

result = algosdk.transaction.wait_for_confirmation(
    client,
    tx_id,
    4
)

print("USDC OPT-IN SUCCESS!")
print("Confirmed round:", result["confirmed-round"])