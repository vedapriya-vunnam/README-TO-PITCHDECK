import algosdk

private_key, address = algosdk.account.generate_account()
mnemonic_phrase = algosdk.mnemonic.from_private_key(private_key)

print("Address:", address)
print("Mnemonic:", mnemonic_phrase)