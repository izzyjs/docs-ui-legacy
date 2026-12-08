import '@adonisjs/core/types/http'

type ParamValue = string | number | bigint | boolean

export type ScannedRoutes = {
  ALL: {
    'livewire.upload-file': { paramsTuple?: []; params?: {} }
    'livewire.preview-file': { paramsTuple?: []; params?: {} }
    'home': { paramsTuple?: []; params?: {} }
    'pricing.index': { paramsTuple?: []; params?: {} }
    'docs.index': { paramsTuple?: []; params?: {} }
    'docs.show': { paramsTuple: [ParamValue,ParamValue]; params: {'section': ParamValue,'slug': ParamValue} }
    'login': { paramsTuple?: []; params?: {} }
    'auth.github.redirect': { paramsTuple?: []; params?: {} }
    'auth.github.callback': { paramsTuple?: []; params?: {} }
    'dashboard': { paramsTuple?: []; params?: {} }
    'pricing.checkout': { paramsTuple?: []; params?: {} }
    'logout': { paramsTuple?: []; params?: {} }
    'webhooks.stripe': { paramsTuple?: []; params?: {} }
    'api.auth.verify': { paramsTuple?: []; params?: {} }
    'registry.pro': { paramsTuple: [...ParamValue[]]; params: {'*': ParamValue[]} }
  }
  GET: {
    'livewire.preview-file': { paramsTuple?: []; params?: {} }
    'home': { paramsTuple?: []; params?: {} }
    'pricing.index': { paramsTuple?: []; params?: {} }
    'docs.index': { paramsTuple?: []; params?: {} }
    'docs.show': { paramsTuple: [ParamValue,ParamValue]; params: {'section': ParamValue,'slug': ParamValue} }
    'login': { paramsTuple?: []; params?: {} }
    'auth.github.redirect': { paramsTuple?: []; params?: {} }
    'auth.github.callback': { paramsTuple?: []; params?: {} }
    'dashboard': { paramsTuple?: []; params?: {} }
    'registry.pro': { paramsTuple: [...ParamValue[]]; params: {'*': ParamValue[]} }
  }
  HEAD: {
    'livewire.preview-file': { paramsTuple?: []; params?: {} }
    'home': { paramsTuple?: []; params?: {} }
    'pricing.index': { paramsTuple?: []; params?: {} }
    'docs.index': { paramsTuple?: []; params?: {} }
    'docs.show': { paramsTuple: [ParamValue,ParamValue]; params: {'section': ParamValue,'slug': ParamValue} }
    'login': { paramsTuple?: []; params?: {} }
    'auth.github.redirect': { paramsTuple?: []; params?: {} }
    'auth.github.callback': { paramsTuple?: []; params?: {} }
    'dashboard': { paramsTuple?: []; params?: {} }
    'registry.pro': { paramsTuple: [...ParamValue[]]; params: {'*': ParamValue[]} }
  }
  POST: {
    'livewire.upload-file': { paramsTuple?: []; params?: {} }
    'pricing.checkout': { paramsTuple?: []; params?: {} }
    'logout': { paramsTuple?: []; params?: {} }
    'webhooks.stripe': { paramsTuple?: []; params?: {} }
    'api.auth.verify': { paramsTuple?: []; params?: {} }
  }
}
declare module '@adonisjs/core/types/http' {
  export interface RoutesList extends ScannedRoutes {}
}