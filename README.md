## ElasticSearch là gì?

Elasticsearch là một `search engine` (máy tìm kiếm) mã nguồn mở, phân tán, dùng để lưu trữ và tìm kiếm dữ liệu cực kỳ nhanh

### Các khái niệm xoay quanh

1. Document
- Là đơn vị dữ liệu nhỏ nhất trong Elasticsearch
- Một document là dạng JSON: chứa các cặp key-value như { "title": "Hello", "views": 100 }

Có thể hiểu tương đương với 1 record trong DB

2. Index
- Tập hợp của nhiều document.

Có thể hiểu như 1 table trong DB

So sánh index trong elasticSearch và index trong DB

3. Field (Trường dữ liệu)
- Từng field có kiểu dữ liệu riêng (string, number, date, boolean...).

4. Inverted Index

- Nó lưu trữ các từ khóa → danh sách document chứa từ đó. (Giống như một mục lục từ khóa, giúp tìm kiếm cực nhanh.)

5. Query (Truy vấn)
- Dùng JSON để hỏi dữ liệu trong Elasticsearch.

Có nhiều loại truy vấn:
- match (tìm kiếm full-text)
- term (tìm chính xác)
- range (tìm trong khoảng)
- bool (tổ hợp điều kiện)


### Logic xử lý của ElasticSearch


