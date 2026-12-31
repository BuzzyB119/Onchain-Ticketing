// The buying steps, kept apart from the page so they can be tested without a browser or a wallet.

export function buyButton({ address, loading }) {
  return {
    disabled: !address || loading,
    label: loading ? 'Processing...' : 'Buy with BaseETH',
    hint: address ? null : 'Please connect your wallet to purchase tickets.',
  };
}

export async function buyTickets({ address, walletClient, quantity, connect, notify, log, setLoading }) {
  if (!address || !walletClient) {
    notify('Please connect your wallet.');
    return;
  }
  setLoading(true);
  try {
    const contract = await connect(walletClient);
    for (let i = 0; i < quantity; i++) {
      const tx = await contract.mint(address);
      await tx.wait();
    }
    notify('Tickets purchased and NFTs minted!');
  } catch (error) {
    log('Error purchasing tickets:', error);
    notify('Purchase failed. Check console for details.');
  } finally {
    setLoading(false);
  }
}
