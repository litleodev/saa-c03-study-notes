// CloudFront & Global Accelerator — Amazon CloudFront / AWS Global Accelerator. Schema: xem data/README.md
SAA.add("service", {
  "id": "cloudfront",
  "name": "CloudFront & Global Accelerator",
  "fullName": "Amazon CloudFront / AWS Global Accelerator",
  "priority": 3,
  "summary": "Hai dịch vụ dùng mạng edge (các điểm hiện diện của AWS đặt gần người dùng trên khắp thế giới) để tăng tốc cho người dùng ở xa. CloudFront là CDN, lưu bản sao nội dung HTTP/HTTPS ở gần người dùng; Global Accelerator không lưu gì mà đưa traffic TCP/UDP vào mạng riêng của AWS sớm nhất để đường đi nhanh và ổn định hơn.",
  "sections": [
    {
      "title": "CDN và CloudFront",
      "items": [
        {
          "label": "CDN",
          "text": "<b>Content Delivery Network</b>: một mạng lưới máy chủ đặt ở nhiều nơi trên thế giới, <b>lưu bản sao nội dung ở gần người dùng</b>. Người dùng nhận nội dung từ máy chủ gần mình thay vì từ máy chủ gốc ở xa, nên tải nhanh hơn và máy chủ gốc đỡ tải."
        },
        {
          "label": "CloudFront",
          "text": "Dịch vụ <b>CDN của AWS</b>: nhận request của người dùng tại edge location gần họ nhất, trả nội dung đang có trong cache, hoặc lấy từ origin rồi lưu lại cho lần sau.",
          "list": [
            "Chỉ phục vụ <b>HTTP/HTTPS</b> (kèm WebSocket), <b>không hỗ trợ UDP</b> hay TCP thuần.",
            "Tích hợp với WAF (firewall cho ứng dụng web) và Shield (dịch vụ chống DDoS)."
          ],
          "children": [
            {
              "label": "Edge location",
              "text": "Một <b>điểm hiện diện của AWS đặt gần người dùng cuối</b>, nằm ngoài các Region và có số lượng nhiều hơn Region rất nhiều. CloudFront lưu cache và trả nội dung từ đây."
            },
            {
              "label": "Origin",
              "text": "<b>Nơi chứa nội dung gốc</b> mà CloudFront lấy về khi trong cache chưa có. Origin là S3, ALB, EC2, hoặc HTTP server bất kỳ."
            },
            {
              "label": "Distribution",
              "text": "<b>Một cấu hình CloudFront</b> bạn tạo ra: khai báo các origin, cách cache, cách bảo mật. Mỗi distribution có một domain riêng dạng xxxx.cloudfront.net để người dùng truy cập, và gắn được custom domain."
            },
            {
              "label": "Price class",
              "text": "Thiết lập của distribution <b>giới hạn nhóm edge location được dùng</b> để giảm chi phí (bỏ bớt các khu vực đắt). Price class không liên quan tới việc request đi tới origin nào."
            }
          ]
        },
        {
          "label": "Chi phí của CloudFront",
          "text": "CloudFront tính phí theo <b>data transfer từ CloudFront ra internet</b> và theo <b>số request</b>.",
          "list": [
            "Data transfer từ origin trên AWS (S3, ALB, EC2) sang CloudFront <b>miễn phí</b>.",
            "Phí truyền dữ liệu ra (Data Transfer Out, DTO) qua CloudFront thường rẻ hơn phục vụ thẳng từ S3, và cache còn làm giảm số request vào S3."
          ]
        }
      ]
    },
    {
      "title": "Cache và định tuyến tới origin",
      "items": [
        {
          "label": "Cache",
          "text": "<b>Bản sao của response</b> mà CloudFront lưu tại edge location. Request sau cho cùng nội dung được trả ngay từ bản sao này, không phải hỏi lại origin.",
          "children": [
            {
              "label": "Cache hit và cache miss",
              "text": "<b>Cache hit</b>: edge location đã có bản sao, trả ngay cho người dùng. <b>Cache miss</b>: chưa có bản sao, CloudFront phải gửi request về origin, nên chậm hơn."
            },
            {
              "label": "Cache key",
              "text": "<b>Tập giá trị dùng để nhận diện một bản sao trong cache</b>, mặc định là đường dẫn URL, có thể thêm query string, header, cookie. Hai request có cùng cache key được coi là cùng một nội dung."
            },
            {
              "label": "TTL",
              "text": "<b>Time to live</b>: thời gian một bản sao được giữ trong cache trước khi CloudFront hỏi lại origin."
            },
            {
              "label": "Cache policy",
              "text": "Thiết lập quyết định <b>cache key và TTL</b> cho một cache behavior. Managed policy (policy AWS tạo sẵn) hay gặp: <b>CachingOptimized</b> cho nội dung tĩnh, và <b>CachingDisabled</b> (không cache) cho API và nội dung dynamic."
            },
            {
              "label": "Nội dung dynamic",
              "text": "Nội dung <b>thay đổi theo từng request hoặc từng người dùng</b> (kết quả API, trang cá nhân hóa). Với loại nội dung này cache hầu như luôn miss, nên cache của CloudFront không giúp giảm độ trễ đáng kể."
            }
          ]
        },
        {
          "label": "Cache behavior",
          "text": "Một <b>quy tắc theo path pattern</b> trong distribution, quyết định request khớp pattern đó được gửi tới origin nào và cache ra sao. Nhờ cache behavior, một distribution dùng được <b>nhiều origin</b>: ví dụ /static/* → S3, /api/* → ALB."
        },
        {
          "label": "Origin group",
          "text": "Một nhóm gồm <b>primary origin và secondary origin</b>, dùng để làm <b>origin failover</b>: khi primary lỗi hoặc trả về status code đã cấu hình (500, 503, 404...), CloudFront tự chuyển request sang secondary."
        }
      ]
    },
    {
      "title": "Origin S3 và nội dung riêng tư",
      "items": [
        {
          "label": "S3 làm origin",
          "text": "Một bucket S3 có hai loại endpoint dùng được làm origin của CloudFront, và có hai cơ chế để chỉ CloudFront mới đọc được bucket.",
          "children": [
            {
              "label": "S3 REST endpoint",
              "text": "Endpoint API thông thường của bucket. Hỗ trợ HTTPS, hỗ trợ cả upload (PUT/POST), bucket giữ <b>private</b> được và dùng được <b>OAC</b>."
            },
            {
              "label": "S3 website endpoint",
              "text": "Endpoint của tính năng static website hosting trên S3. Chỉ nhận GET/HEAD, chỉ HTTP, bucket phải public, và <b>không dùng được OAC</b>."
            },
            {
              "label": "Origin Access Control (OAC)",
              "text": "Cơ chế để <b>chỉ CloudFront được đọc bucket S3</b>: CloudFront ký request gửi tới S3, và bucket policy chỉ cho phép distribution đó. Bucket không cần public, người dùng không truy cập thẳng vào S3 được. OAC hỗ trợ SSE-KMS, mọi Region và cả PUT/POST."
            },
            {
              "label": "Origin Access Identity (OAI)",
              "text": "<b>Cách cũ</b> có cùng mục đích với OAC. OAC được khuyến nghị thay cho OAI vì hỗ trợ SSE-KMS, mọi Region và PUT/POST."
            },
            {
              "type": "table",
              "label": "So sánh S3 REST endpoint và S3 website endpoint",
              "columns": ["Tiêu chí", "S3 REST endpoint", "S3 website endpoint"],
              "rows": [
                ["Method", "GET, HEAD, PUT, POST...", "Chỉ GET/HEAD"],
                ["Giao thức tới origin", "HTTPS", "Chỉ HTTP"],
                ["Bucket", "Giữ private được", "Phải public"],
                ["OAC", "<b>Có</b>", "<b>Không</b>"],
                ["Upload qua CloudFront", "Được", "Không"]
              ]
            }
          ]
        },
        {
          "label": "Nội dung riêng tư",
          "text": "Nội dung mà <b>chỉ người được ứng dụng cấp quyền mới xem được, có thời hạn</b>. Ứng dụng dùng khóa bí mật để ký một quyền truy cập, và CloudFront kiểm tra chữ ký trước khi trả nội dung.",
          "children": [
            {
              "label": "Signed URL",
              "text": "Một URL của CloudFront có <b>quyền truy cập nằm ngay trong URL</b> (chữ ký và thời hạn). Mỗi file một URL. Hợp để cho tải <b>một file</b>, hoặc khi client không hỗ trợ cookie."
            },
            {
              "label": "Signed Cookies",
              "text": "Quyền truy cập nằm trong <b>cookie</b>, còn URL giữ nguyên, không phải đổi URL hiện có. Hợp để cho xem <b>nhiều file</b>: cả khu vực thành viên, video HLS gồm nhiều đoạn."
            },
            {
              "label": "S3 Pre-signed URL",
              "text": "Một URL <b>do S3 ký</b>, cho truy cập tạm thời <b>thẳng vào bucket</b> để upload hoặc download. Đây là tính năng của <a href=\"#s3\">S3</a>, <b>không đi qua CloudFront</b> nên không có cache. Khi bucket chỉ cho phép CloudFront (OAC) thì không dùng được Pre-signed URL, phải dùng Signed URL hoặc Signed Cookies."
            },
            {
              "type": "table",
              "label": "So sánh Signed URL, Signed Cookies và S3 Pre-signed URL",
              "columns": ["Cách", "Cách hoạt động", "Thường dùng cho", "Phân biệt"],
              "rows": [
                ["Signed URL", "Quyền truy cập nằm trong chính URL.", "Cho tải <b>một file</b>, hoặc client không hỗ trợ cookie.", "Mỗi file một URL."],
                ["Signed Cookies", "Quyền truy cập nằm trong cookie, URL giữ nguyên.", "Cho xem <b>nhiều file</b>: cả khu vực thành viên, video HLS gồm nhiều đoạn.", "Không phải đổi URL hiện có."],
                ["S3 Pre-signed URL", "URL do S3 ký, truy cập thẳng vào bucket.", "Upload/download tạm thời, không cần CDN.", "<b>Không đi qua CloudFront</b>: không có cache. Bucket chỉ cho phép CloudFront (OAC) thì dùng Signed URL/Cookies."]
              ]
            }
          ]
        }
      ]
    },
    {
      "title": "Kiểm soát truy cập theo IP và quốc gia",
      "items": [
        {
          "label": "IP nguồn khi có CloudFront",
          "text": "Khi CloudFront đứng trước, origin chỉ thấy <b>IP nguồn của CloudFront</b>, không thấy IP của client. IP của client được CloudFront ghi trong header <b>X-Forwarded-For</b>. Vì vậy Security Group và NACL ở origin không lọc được theo IP của client."
        },
        {
          "label": "Security Group và NACL với CloudFront",
          "text": "Security Group và NACL là firewall của <a href=\"#vpc\">VPC</a> và <b>không gắn được vào CloudFront</b>: Security Group gắn vào ENI (card mạng ảo), NACL gắn vào subnet, còn CloudFront chạy ở edge, bên ngoài VPC."
        },
        {
          "label": "WAF web ACL trên CloudFront",
          "text": "<b>Web ACL</b> là bộ rule của AWS WAF, gắn được vào distribution để lọc request ngay tại edge. Rule dùng <b>IP set</b> (danh sách IP hoặc dải IP) là cách giới hạn IP nào được xem nội dung qua CloudFront."
        },
        {
          "label": "Geo restriction",
          "text": "Tính năng của CloudFront <b>chặn hoặc cho phép request theo quốc gia</b> của người dùng. Geo restriction chỉ lọc theo quốc gia, không liên quan tới high availability của origin."
        }
      ]
    },
    {
      "title": "Xử lý tại edge",
      "items": [
        {
          "label": "Chạy code tại edge",
          "text": "CloudFront cho gắn một đoạn code chạy tại edge để <b>sửa request hoặc response</b> khi chúng đi qua, không cần chỉnh origin. Có hai dịch vụ làm việc này.",
          "children": [
            {
              "label": "Bốn thời điểm chạy code",
              "text": "<b>Viewer request</b> (CloudFront vừa nhận request từ người dùng), <b>origin request</b> (trước khi gửi request về origin, chỉ xảy ra khi cache miss), <b>origin response</b> (vừa nhận response từ origin) và <b>viewer response</b> (trước khi trả response cho người dùng)."
            },
            {
              "label": "CloudFront Functions",
              "text": "Hàm <b>JavaScript rất nhẹ</b>, chạy dưới 1 mili giây và chịu được hàng triệu request mỗi giây. Chỉ chạy ở viewer request và viewer response. Không đọc được body, không gọi tự do ra dịch vụ bên ngoài. Thường dùng để sửa header, redirect, viết lại URL, kiểm tra token đơn giản; rẻ hơn Lambda@Edge."
            },
            {
              "label": "Lambda@Edge",
              "text": "Hàm <b>Lambda (Node.js hoặc Python) chạy tại edge</b>, chạy được lâu hơn (tính bằng giây). Chạy ở cả viewer lẫn <b>origin</b> request/response. Gọi được dịch vụ khác (DynamoDB, API), đọc được body; thường dùng để đổi kích thước ảnh, chọn origin theo logic phức tạp. Mạnh hơn nhưng đắt và chậm hơn CloudFront Functions."
            },
            {
              "type": "table",
              "label": "So sánh CloudFront Functions và Lambda@Edge",
              "columns": ["Loại", "Cách hoạt động", "Thường dùng cho", "Phân biệt"],
              "rows": [
                ["CloudFront Functions", "JavaScript, chạy dưới 1 mili giây, chịu được hàng triệu request/giây. Chỉ chạy ở viewer request/response.", "Sửa header, redirect, viết lại URL, kiểm tra token đơn giản.", "Rẻ hơn. Không đọc được body, không gọi tự do ra dịch vụ bên ngoài."],
                ["Lambda@Edge", "Node.js hoặc Python, chạy lâu hơn (tính bằng giây). Chạy ở cả viewer và <b>origin</b> request/response.", "Gọi dịch vụ khác (DynamoDB, API), đọc body, đổi kích thước ảnh, chọn origin theo logic phức tạp.", "Mạnh hơn nhưng đắt và chậm hơn. Chạy được ở bước origin, tức là chỉ khi cache miss."]
              ]
            }
          ]
        },
        {
          "label": "Field-level encryption",
          "text": "Tính năng của CloudFront <b>mã hóa riêng một số field nhạy cảm</b> (ví dụ số thẻ) trong POST request ngay tại edge, bằng <b>public key</b> do bạn cung cấp.",
          "list": [
            "Mã hóa được tối đa <b>10 field</b>.",
            "Dữ liệu giữ nguyên trạng thái mã hóa suốt cả stack phía sau; chỉ ứng dụng giữ <b>private key</b> mới giải mã được."
          ]
        }
      ]
    },
    {
      "title": "Global Accelerator",
      "items": [
        {
          "label": "Anycast IP",
          "text": "Một địa chỉ IP được <b>quảng bá từ nhiều địa điểm cùng lúc</b>. Gói tin gửi tới IP đó tự đi vào địa điểm gần người gửi nhất, dù mọi người dùng trên thế giới đều dùng chung một IP."
        },
        {
          "label": "Global Accelerator",
          "text": "Dịch vụ mạng cấp cho ứng dụng <b>2 IP anycast tĩnh</b>; traffic của người dùng đi vào edge location gần nhất rồi chạy trên <b>mạng riêng của AWS</b> tới endpoint, thay vì đi phần lớn quãng đường trên internet công cộng.",
          "list": [
            "Hỗ trợ <b>TCP và UDP</b>.",
            "<b>Không cache</b> nội dung; lợi ích đến từ đường đi mạng tốt hơn, nên có lợi cả với API dynamic không cache được.",
            "Failover giữa các Region rất nhanh.",
            "IP tĩnh không đổi, nên phía client hoặc firewall chỉ cần biết 2 IP này.",
            "Không tăng tốc được S3; việc đó thuộc về S3 Transfer Acceleration (tính năng tăng tốc upload của <a href=\"#s3\">S3</a>)."
          ],
          "children": [
            {
              "label": "Endpoint group",
              "text": "Nhóm các endpoint trong <b>một Region</b>. Mỗi Region có ứng dụng là một endpoint group."
            },
            {
              "label": "Endpoint",
              "text": "<b>Đích nhận traffic</b> trong một endpoint group. Endpoint có thể là ALB, NLB, EC2 hoặc Elastic IP."
            },
            {
              "label": "Traffic dial",
              "text": "Thiết lập <b>phần trăm traffic đi vào một endpoint group</b> (tức một Region)."
            },
            {
              "label": "Endpoint weight",
              "text": "Thiết lập <b>tỷ lệ chia traffic giữa các endpoint trong cùng một endpoint group</b>."
            },
            {
              "label": "Hiệu lực của traffic dial và endpoint weight",
              "text": "Thay đổi traffic dial hoặc endpoint weight có hiệu lực <b>trong vài giây</b> và không phụ thuộc DNS cache của client, vì IP của Global Accelerator không đổi. Nhờ đó chúng thường được dùng cho blue/green hoặc canary deployment (chuyển dần traffic sang phiên bản mới) trên phạm vi toàn cầu."
            }
          ]
        },
        {
          "type": "table",
          "label": "So sánh Global Accelerator và Route 53 latency-based routing",
          "columns": ["Tiêu chí", "Global Accelerator", "Route 53 latency-based routing"],
          "rows": [
            ["Cách chọn Region", "IP anycast đưa traffic vào edge gần nhất, rồi chuyển tới endpoint group", "Trả lời DNS bằng Region có độ trễ thấp nhất"],
            ["Đường đi của traffic", "Vào mạng AWS <b>ngay từ edge</b>", "Vẫn đi <b>internet công cộng</b> tới endpoint"],
            ["Phụ thuộc DNS cache", "Không", "Có"],
            ["Với API dynamic không cache được", "Có lợi, vì tối ưu đường đi mạng", "Chỉ chọn Region, không tối ưu đường đi"]
          ]
        },
        {
          "type": "table",
          "label": "So sánh CloudFront và Global Accelerator",
          "columns": ["Tiêu chí", "CloudFront", "Global Accelerator"],
          "rows": [
            ["Giao thức", "HTTP/HTTPS (kèm WebSocket)", "TCP và UDP"],
            ["Cache", "Có", "Không"],
            ["Địa chỉ truy cập", "Domain của distribution", "2 IP anycast tĩnh"],
            ["Cách tăng tốc", "Trả nội dung từ cache ở edge", "Đưa traffic vào mạng AWS sớm nhất, failover nhanh giữa các Region"]
          ]
        }
      ]
    }
  ],
  "tips": [
    {
      "q": "Nội dung tĩnh/động cho người dùng toàn cầu, giảm tải origin",
      "a": "<b>CloudFront</b>."
    },
    {
      "q": "Static asset cho người dùng toàn cầu, phí DTO của S3 cao, không muốn provision hạ tầng",
      "a": "<b>CloudFront + S3</b>."
    },
    {
      "q": "Static từ S3 + dynamic từ ALB trong một distribution",
      "a": "nhiều origin + <b>cache behavior</b> theo path. Loại chọn origin theo price class."
    },
    {
      "q": "Web nhiều tầng (ALB + ASG + Aurora) cần chịu lượng đọc tăng đột biến",
      "a": "<b>CloudFront trước ALB</b> + <b>Aurora Replica</b>. Loại Global Accelerator, Shield, Direct Connect."
    },
    {
      "q": "CloudFront cần HA/failover cho origin",
      "a": "<b>origin group</b>. Loại geo restriction."
    },
    {
      "q": "Upload vào S3 qua CloudFront bằng custom domain HTTPS",
      "a": "chứng chỉ ACM ở <b>us-east-1</b> + <b>OAC</b>. Loại ACM ở region của bucket, S3 website endpoint, signed URL."
    },
    {
      "q": "Cần giữ bucket S3 private hoặc upload qua CloudFront",
      "a": "origin là <b>S3 REST endpoint + OAC</b>. S3 website endpoint → sai (bucket phải public, chỉ GET/HEAD, không dùng được OAC)."
    },
    {
      "q": "Đề cũ ghi <b>OAI</b> (Origin Access Identity)",
      "a": "coi như tương đương <b>OAC</b>: cùng mục đích là chỉ cho CloudFront đọc bucket S3."
    },
    {"q": "Video trả phí chỉ cho người dùng đăng nhập", "a": "<b>Signed URL/Cookies</b>."},
    {"q": "Cấp quyền xem nhiều file riêng tư mà không đổi URL", "a": "<b>Signed Cookies</b>."},
    {
      "q": "Chỉ cho một dải IP xem nội dung S3 qua CloudFront",
      "a": "<b>WAF web ACL (IP set)</b> trên CloudFront + <b>OAC</b>. Loại NACL/SG gắn vào CloudFront, WAF gắn vào S3."
    },
    {
      "q": "Chặn một số quốc gia, app <b>đã đi qua CloudFront</b>",
      "a": "<b>CloudFront geo restriction</b> (hoặc WAF trên CloudFront). Chỉ có ALB → <b>WAF geo match</b> trên ALB."
    },
    {
      "q": "Sửa header hoặc redirect cho lượng request rất lớn, chi phí thấp nhất",
      "a": "<b>CloudFront Functions</b>."
    },
    {
      "q": "Bảo vệ dữ liệu nhạy cảm (số thẻ, PII) trong form ngay từ edge",
      "a": "<b>field-level encryption</b>. Loại “KMS encryption cho từng field”."
    },
    {
      "q": "TCP/UDP (game, VoIP, live real-time) toàn cầu hoặc cần IP tĩnh cho whitelist",
      "a": "<b>Global Accelerator</b>. Đề có <b>UDP</b> → không phải CloudFront."
    },
    {
      "q": "Quá nhiều ALB ở nhiều region, firewall phải whitelist quá nhiều IP",
      "a": "<b>Global Accelerator</b>. Loại gắn EIP cho ALB, gắn EIP cho ASG, NLB + EIP trước ALB."
    },
    {
      "q": "App toàn cầu sau NLB ở nhiều region, giữ hạ tầng, giảm latency",
      "a": "<b>Global Accelerator</b>. Loại Route 53 latency-based, CloudFront, cross-zone load balancing."
    },
    {
      "q": "API HTTPS <b>dynamic</b> (không cache được) ở một Region, user nơi khác bị chậm, không muốn migrate",
      "a": "<b>Global Accelerator</b>. Loại CloudFront + CachingOptimized, Route 53 latency-based."
    },
    {
      "q": "Blue/green toàn cầu khi client mobile cache DNS lâu",
      "a": "<b>Global Accelerator</b> (traffic dial + endpoint weight)."
    }
  ],
  "compare": [
    {
      "name": "CloudFront vs Global Accelerator",
      "diff": "CloudFront: HTTP, có cache. Global Accelerator: TCP/UDP, không cache, IP tĩnh, failover nhanh."
    }
  ]
});
