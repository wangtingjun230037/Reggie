//提交订单
function  addOrderApi(data){
    return $axios({
        'url': '/order/submit',
        'method': 'post',
        data
      })
}

//查询所有订单
function orderListApi() {
  return $axios({
    'url': '/order/list',
    'method': 'get',
  })
}

//分页查询订单
function orderPagingApi(data) {
  return $axios({
      'url': '/order/userPage',
      'method': 'get',
      params:{...data}
  })
}

//再来一单
function orderAgainApi(data) {
  return $axios({
      'url': '/order/again',
      'method': 'post',
      data
  })
}

//手机网站支付（alipay.trade.wap.pay）：返回自提交 form HTML，前端 document.write 即可跳转支付宝
function wapPayApi(orderNo) {
  return $axios({
      'url': '/alipay/wapPay',
      'method': 'get',
      params: { orderNo }
  })
}

//主动查询交易状态（alipay.trade.query）：用于支付结果页确认真实支付状态
function queryPayApi(orderNo) {
  return $axios({
      'url': '/alipay/query',
      'method': 'get',
      params: { orderNo }
  })
}

//订单码支付（alipay.trade.precreate）：返回二维码链接 qr_code，前端渲染二维码图片供用户扫码
function qrcodePayApi(orderNo) {
  return $axios({
      'url': '/alipay/qrcode',
      'method': 'get',
      params: { orderNo }
  })
}