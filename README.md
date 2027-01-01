# SofuSeek
静态软胶商店。打开 index.html 即可预览。GitHub Pages 可从 main 分支根目录发布。

商品在 catalog.js 的 toys 数组中维护，当前为奥特曼预售样例，1280 元为预览价格。必填字段为正整数 i（唯一递增编号）、name、brand、type（全新现货、中古二手、预售新品）、price（元）、stock（可售件数）。image 为主图路径，gallery 为其他图片路径数组。详情链接格式为 #item-编号。

可选字段包括 color、size、condition、accessories、defects、description、shipping、deadline（带时区的 ISO 日期时间）、deposit（定金，元）。status 可设为已售或下架。下架数据仍可在源码中查看，切勿写入成本、客户资料或密钥。

收藏和购物车保存在当前浏览器。每款限一件，按总价合计。结算页仅使用示例地址和模拟支付，未接入订单、支付和库存锁定。
