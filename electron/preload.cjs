const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('posApi', {
  getState: () => ipcRenderer.invoke('pos:getState'),
  login: (payload) => ipcRenderer.invoke('pos:login', payload),
  logout: () => ipcRenderer.invoke('pos:logout'),
  processOrder: (payload) => ipcRenderer.invoke('pos:processOrder', payload),
  markOrderDone: (trxId) => ipcRenderer.invoke('pos:markOrderDone', trxId),
  addExpense: (payload) => ipcRenderer.invoke('pos:addExpense', payload),
  restockIngredient: (payload) => ipcRenderer.invoke('pos:restockIngredient', payload),
  addIngredient: (payload) => ipcRenderer.invoke('pos:addIngredient', payload),
  addProduct: (payload) => ipcRenderer.invoke('pos:addProduct', payload),
  updateProduct: (payload) => ipcRenderer.invoke('pos:updateProduct', payload),
  deleteProduct: (id) => ipcRenderer.invoke('pos:deleteProduct', id),
  saveSettings: (payload) => ipcRenderer.invoke('pos:saveSettings', payload),
  resetDemo: () => ipcRenderer.invoke('pos:resetDemo')
});
