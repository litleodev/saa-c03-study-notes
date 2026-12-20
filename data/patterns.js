// Các pattern kiến trúc: những dịch vụ thường đi cùng nhau. Schema: xem data/README.md
SAA.add("patterns", [
  {
    "id": "static-site",
    "group": "Web & Frontend",
    "title": "Host frontend tĩnh (SPA / static website)",
    "flow": [
      {"label": "Người dùng"},
      {"label": "Route 53", "service": "route53"},
      {"label": "CloudFront", "service": "cloudfront"},
      {"label": "S3 (private, OAC)", "service": "s3"}
    ],
    "desc": "Build React/Vue/Angular thành file tĩnh và đặt trên S3. CloudFront cache tại edge và gắn HTTPS bằng chứng chỉ ACM (tạo ở us-east-1). OAC giữ bucket ở chế độ private. Route 53 dùng Alias record trỏ domain về CloudFront.",
    "why": [
      {
        "choice": "Bucket S3 để private và dùng OAC, không mở public",
        "reason": "bucket public thì ai cũng đọc thẳng được object từ S3, bỏ qua HTTPS, cache và WAF đặt ở CloudFront. OAC cho phép bucket policy chỉ chấp nhận request do đúng distribution CloudFront đó ký."
      },
      {
        "choice": "CloudFront đặt trước S3",
        "reason": "bucket nằm ở một region nên người dùng ở xa bị trễ. CloudFront giữ bản cache ở edge location gần người dùng, và cho gắn chứng chỉ HTTPS với domain riêng, điều mà S3 website endpoint không hỗ trợ."
      },
      {
        "choice": "Chứng chỉ ACM tạo ở us-east-1",
        "reason": "CloudFront là dịch vụ global và chỉ đọc chứng chỉ ACM ở region us-east-1, dù bucket hay người dùng ở region nào."
      },
      {
        "choice": "Alias record, không phải CNAME",
        "reason": "chuẩn DNS không cho đặt CNAME ở domain gốc (example.com). Alias là kiểu record riêng của Route 53, trỏ được domain gốc tới CloudFront và không tính phí query."
      },
      {
        "choice": "Không dùng EC2 làm web server",
        "reason": "file tĩnh không cần chạy code phía server. S3 và CloudFront tự scale và tính tiền theo dung lượng lưu, lượng request; EC2 thì phải trả tiền theo giờ, tự vá và tự lo high availability."
      }
    ],
    "when": "Website tĩnh, người dùng toàn cầu, chi phí thấp, không cần server."
  },
  {
    "id": "three-tier",
    "group": "Web & Frontend",
    "title": "Web app 3 tầng có high availability",
    "flow": [
      {"label": "Route 53", "service": "route53"},
      {"label": "ALB", "service": "elb"},
      {"label": "EC2 trong ASG (nhiều AZ)", "service": "asg"},
      {"label": "ElastiCache", "service": "elasticache"},
      {"label": "RDS Multi-AZ", "service": "rds"}
    ],
    "desc": "ALB ở public subnet; EC2 trong ASG ở private subnet trên ít nhất 2 AZ; database ở private subnet với Multi-AZ. Session lưu ở ElastiCache hoặc DynamoDB để EC2 stateless. EC2 đi ra internet qua NAT Gateway mỗi AZ.",
    "why": [
      {
        "choice": "ALB ở public subnet",
        "reason": "người dùng trên internet phải kết nối được tới ALB, nên ALB cần đường vào từ internet: subnet có route tới Internet Gateway và ALB có IP public."
      },
      {
        "choice": "EC2 ở private subnet",
        "reason": "EC2 chỉ nhận request từ ALB qua IP private, không ai trên internet cần gọi thẳng vào. Private subnet không có đường vào từ internet nên kẻ tấn công không chạm tới EC2 được."
      },
      {
        "choice": "Database ở private subnet",
        "reason": "chỉ tầng app gọi database. Dữ liệu là thứ cần bảo vệ nhất, nên đặt ở nơi không có đường vào lẫn đường ra internet."
      },
      {
        "choice": "NAT Gateway ở mỗi AZ",
        "reason": "EC2 trong private subnet vẫn cần đi ra internet để tải bản vá, gọi API bên ngoài. NAT Gateway nằm trong 1 AZ, nên mỗi AZ một cái để một AZ sự cố không làm AZ còn lại mất đường ra."
      },
      {
        "choice": "Security Group nối chuỗi: ALB nhận 443 từ 0.0.0.0/0, EC2 nhận 80 từ SG của ALB, RDS nhận port DB từ SG của EC2",
        "reason": "mỗi tầng chỉ cần nhận traffic từ tầng ngay trước nó. Dùng Security Group ID làm source thì rule vẫn đúng khi ASG thêm bớt instance và IP thay đổi. SG là stateful nên không cần rule cho chiều trả về."
      },
      {
        "choice": "Mỗi tầng có subnet ở ít nhất 2 AZ",
        "reason": "một subnet chỉ nằm trong 1 AZ. Muốn chịu được sự cố một AZ thì mỗi tầng phải có subnet ở AZ khác."
      }
    ],
    "when": "Kiến trúc web cổ điển cần highly available và scalable.",
    "services": ["vpc", "ec2"]
  },
  {
    "id": "web-protection",
    "group": "Web & Frontend",
    "title": "Bảo vệ ứng dụng web trước tấn công",
    "flow": [
      {"label": "Người dùng"},
      {"label": "WAF + Shield", "service": "security-services"},
      {"label": "CloudFront", "service": "cloudfront"},
      {"label": "ALB", "service": "elb"},
      {"label": "Ứng dụng"}
    ],
    "desc": "WAF chặn SQL injection, XSS và lọc theo rate/IP/quốc gia. Shield Standard chống DDoS tầng 3/4 miễn phí; Shield Advanced cho mức bảo vệ cao hơn. Origin chỉ nhận traffic từ CloudFront (custom header hoặc managed prefix list).",
    "why": [
      {
        "choice": "WAF, không phải Security Group hay NACL",
        "reason": "Security Group và NACL chỉ lọc theo IP, port và protocol, không đọc được nội dung request. WAF làm việc ở tầng 7 nên xem được URL, header, body để nhận ra SQL injection, XSS, và có rate-based rule để chặn IP gửi quá nhiều request."
      },
      {
        "choice": "Gắn WAF ở CloudFront",
        "reason": "request xấu bị chặn ngay tại edge, trước khi đi tới ALB và ứng dụng, nên origin không tốn tài nguyên xử lý chúng."
      },
      {
        "choice": "Shield Standard là mặc định, Shield Advanced khi cần mức cao hơn",
        "reason": "Shield Standard tự bật, miễn phí, chống các kiểu DDoS phổ biến ở tầng 3/4. Shield Advanced trả phí, thêm bảo vệ tầng 7 cùng WAF, có đội hỗ trợ khi bị tấn công và bảo vệ chi phí phát sinh do phải scale trong lúc bị tấn công."
      },
      {
        "choice": "Origin chỉ nhận traffic từ CloudFront",
        "reason": "nếu ALB vẫn mở cho cả internet, kẻ tấn công gọi thẳng vào địa chỉ của ALB và bỏ qua toàn bộ lớp WAF đặt ở CloudFront."
      }
    ],
    "when": "Đề nhắc tới SQL injection, DDoS, chặn IP hoặc chặn quốc gia."
  },
  {
    "id": "containers-web",
    "group": "Web & Frontend",
    "title": "Ứng dụng container không cần quản lý server",
    "flow": [
      {"label": "ALB", "service": "elb"},
      {"label": "ECS trên Fargate", "service": "containers"},
      {"label": "EFS (dữ liệu dùng chung)", "service": "efs-fsx"}
    ],
    "desc": "Image lưu trong ECR. ALB routing theo path tới từng service. Các task cần chia sẻ file thì mount EFS. Secret lấy từ Secrets Manager qua task definition.",
    "why": [
      {
        "choice": "Fargate, không phải EC2 launch type",
        "reason": "với Fargate, AWS chạy và vá hạ tầng bên dưới, mình chỉ khai báo CPU và memory cho từng task. EC2 launch type buộc phải tự quản lý, vá và scale cụm instance chứa container."
      },
      {
        "choice": "ALB, không phải NLB",
        "reason": "ALB làm việc ở tầng 7 nên đọc được path và host của request để chuyển tới target group của từng service. NLB ở tầng 4 chỉ thấy IP và port, không routing theo path được."
      },
      {
        "choice": "EFS cho dữ liệu dùng chung",
        "reason": "ổ đĩa tạm của Fargate task mất khi task dừng và không chia sẻ được giữa các task. EFS là file system mạng, nhiều task ở nhiều AZ mount cùng lúc và dữ liệu vẫn còn sau khi task bị thay."
      },
      {
        "choice": "Secret lấy từ Secrets Manager, không ghi vào image hay biến môi trường dạng text",
        "reason": "ai đọc được image hoặc task definition cũng đọc được secret ghi sẵn trong đó. Task definition chỉ tham chiếu tới secret; ECS lấy giá trị lúc khởi động task, và secret được rotate mà không cần build lại image."
      }
    ],
    "when": "Container, microservices, \"không muốn quản lý server\"."
  },
  {
    "id": "global-tcp",
    "group": "Web & Frontend",
    "title": "Ứng dụng TCP/UDP toàn cầu cần IP tĩnh",
    "flow": [
      {"label": "Người dùng"},
      {"label": "Global Accelerator", "service": "cloudfront"},
      {"label": "NLB ở nhiều region", "service": "elb"},
      {"label": "EC2", "service": "ec2"}
    ],
    "desc": "Global Accelerator cấp 2 IP anycast tĩnh, đưa traffic vào mạng AWS gần người dùng nhất và failover giữa các region trong vài giây.",
    "why": [
      {
        "choice": "Global Accelerator, không phải CloudFront",
        "reason": "CloudFront phục vụ HTTP/HTTPS và mạnh ở việc cache nội dung. Global Accelerator làm việc ở tầng 4, nhận mọi traffic TCP/UDP và không cache, hợp với game, VoIP, IoT."
      },
      {
        "choice": "2 IP anycast tĩnh",
        "reason": "hai IP này không đổi dù thêm bớt region hay thay NLB phía sau, nên đối tác chỉ cần whitelist một lần."
      },
      {
        "choice": "Không failover bằng Route 53",
        "reason": "failover bằng DNS phụ thuộc TTL và cache ở phía client, nên có client vẫn gọi vào region lỗi một lúc lâu. Với Global Accelerator, IP giữ nguyên và việc đổi hướng diễn ra trong mạng AWS, không chờ cache DNS hết hạn."
      },
      {
        "choice": "Traffic vào mạng AWS tại edge gần người dùng nhất",
        "reason": "phần lớn quãng đường đi trên mạng riêng của AWS thay vì qua nhiều chặng trên internet công cộng, nên độ trễ thấp và ổn định hơn."
      },
      {
        "choice": "NLB, không phải ALB",
        "reason": "NLB làm việc ở tầng 4, nhận được TCP và UDP với độ trễ rất thấp. ALB chỉ xử lý HTTP/HTTPS."
      }
    ],
    "when": "Game, VoIP, IoT; đối tác cần whitelist IP cố định."
  },
  {
    "id": "serverless-api",
    "group": "Serverless & Event-driven",
    "title": "Backend API serverless",
    "flow": [
      {"label": "Client"},
      {"label": "Cognito User Pools", "service": "cognito"},
      {"label": "API Gateway", "service": "apigw"},
      {"label": "Lambda", "service": "lambda"},
      {"label": "DynamoDB", "service": "dynamodb"}
    ],
    "desc": "Cognito xác thực người dùng và cấp JWT; API Gateway kiểm tra token, throttling, cache. Lambda xử lý logic; DynamoDB lưu dữ liệu. Kết hợp với pattern host frontend trên S3 + CloudFront là thành một web app full-serverless.",
    "why": [
      {
        "choice": "Lambda, không phải EC2",
        "reason": "Lambda tự scale theo số request và chỉ tính tiền khi code chạy. Với tải không đều, EC2 phải chạy sẵn và tốn tiền cả lúc không có request."
      },
      {
        "choice": "API Gateway đặt trước Lambda",
        "reason": "API Gateway cho Lambda một HTTP endpoint, đồng thời kiểm tra token, throttling và cache ngay tại đó. Request không hợp lệ bị từ chối trước khi Lambda chạy nên không tốn tiền Lambda."
      },
      {
        "choice": "Cognito User Pools, không phải Identity Pools",
        "reason": "User Pools là thư mục người dùng: lo đăng ký, đăng nhập và cấp JWT để API Gateway kiểm tra. Identity Pools làm việc khác: đổi token lấy AWS credential tạm thời để client gọi thẳng dịch vụ AWS."
      },
      {
        "choice": "DynamoDB, không phải RDS",
        "reason": "DynamoDB được gọi qua HTTPS API, không giữ connection, và scale theo request. RDS chạy trên instance tính tiền theo giờ và có giới hạn số connection, dễ cạn khi Lambda scale lên nhiều bản chạy đồng thời."
      }
    ],
    "when": "\"Serverless\", \"least operational overhead\", tải không đều."
  },
  {
    "id": "s3-event",
    "group": "Serverless & Event-driven",
    "title": "Xử lý file khi upload lên S3",
    "flow": [
      {"label": "Upload"},
      {"label": "S3", "service": "s3"},
      {"label": "S3 Event Notification"},
      {"label": "Lambda", "service": "lambda"},
      {"label": "S3 / DynamoDB"}
    ],
    "desc": "Mỗi object mới kích hoạt Lambda để tạo thumbnail, quét file, trích metadata. Khi lượng file lớn hoặc cần retry, đặt SQS ở giữa: S3 → SQS → Lambda.",
    "why": [
      {
        "choice": "S3 Event Notification, không quét bucket theo lịch",
        "reason": "S3 tự phát sự kiện ngay khi object được tạo, nên file được xử lý gần như tức thì và không tốn công liệt kê bucket để tìm file mới."
      },
      {
        "choice": "Lambda, không phải EC2 chờ sẵn",
        "reason": "upload đến không đều; Lambda chỉ chạy khi có sự kiện và tự chạy song song nhiều bản khi nhiều file đến cùng lúc. Giới hạn cần nhớ: mỗi lần chạy tối đa 15 phút."
      },
      {
        "choice": "Thêm SQS ở giữa khi lượng file lớn hoặc cần retry",
        "reason": "khi S3 gọi Lambda trực tiếp (bất đồng bộ), hàm lỗi chỉ được thử lại 2 lần rồi sự kiện bị bỏ nếu không cấu hình DLQ hay destination. Với SQS, message nằm lại trong queue cho tới khi xử lý xong, số lần thử lại và DLQ do mình cấu hình, và queue làm đệm khi file đến dồn dập."
      },
      {
        "choice": "Ghi kết quả sang bucket hoặc prefix khác",
        "reason": "nếu Lambda ghi kết quả vào đúng nơi đang kích hoạt nó, object mới lại sinh sự kiện mới và Lambda tự gọi chính nó thành vòng lặp vô hạn."
      }
    ],
    "when": "Tạo thumbnail, xử lý ảnh/video/tài liệu ngay khi upload."
  },
  {
    "id": "document-ai",
    "group": "Serverless & Event-driven",
    "title": "Phân tích nội dung tài liệu bằng AI",
    "flow": [
      {"label": "PDF / tài liệu scan trên S3", "service": "s3"},
      {"label": "Textract", "service": "ai-ml"},
      {"label": "Comprehend", "service": "ai-ml"},
      {"label": "Kết quả trên S3", "service": "s3"},
      {"label": "Athena / QuickSight", "service": "analytics"}
    ],
    "desc": "Textract trích text, form và bảng từ tài liệu. Comprehend phân tích sentiment, entity, key phrase của text đó. Kết quả JSON lưu ở S3 để query bằng Athena hoặc vẽ dashboard bằng QuickSight. Lambda hoặc Step Functions điều phối các bước khi có file mới.",
    "why": [
      {
        "choice": "Textract đứng trước Comprehend",
        "reason": "tài liệu scan là ảnh, chưa có text để phân tích. Textract trích text ra trước, rồi Comprehend mới phân tích sentiment, entity, key phrase trên text đó."
      },
      {
        "choice": "Textract, không phải Rekognition",
        "reason": "Textract được làm riêng cho tài liệu: ngoài text còn giữ được cấu trúc form (cặp key-value) và bảng. Rekognition phân tích ảnh và video nói chung, có đọc được chữ trong ảnh nhưng không hiểu cấu trúc tài liệu."
      },
      {
        "choice": "Dịch vụ AI có sẵn, không tự train model bằng SageMaker",
        "reason": "Textract và Comprehend là model đã train sẵn, gọi qua API, không cần dữ liệu train hay hạ tầng. SageMaker chỉ cần khi phải xây model riêng, và khi đó phải tự lo train, deploy, vận hành."
      },
      {
        "choice": "Kết quả lưu ở S3 và query bằng Athena",
        "reason": "Athena chạy SQL trực tiếp trên file JSON ở S3, không cần dựng database rồi nạp dữ liệu vào, và chỉ tính tiền theo lượng dữ liệu mỗi query quét."
      }
    ],
    "when": "\"Analyze sentiment / tone\" của tài liệu, bài báo, hồ sơ scan; \"least operational overhead\".",
    "services": ["lambda", "step-functions"]
  },
  {
    "id": "mobile-upload",
    "group": "Serverless & Event-driven",
    "title": "Client upload trực tiếp lên S3",
    "flow": [
      {"label": "App mobile / web"},
      {"label": "Cognito Identity Pools", "service": "cognito"},
      {"label": "S3", "service": "s3"}
    ],
    "desc": "Client nhận credential tạm thời (Identity Pools) hoặc pre-signed URL (tính năng của S3, do backend tạo), rồi upload thẳng lên S3 thay vì đi qua server, giảm tải và chi phí.",
    "why": [
      {
        "choice": "Upload thẳng lên S3, không đi qua server",
        "reason": "nếu file đi qua EC2 hay API thì server phải gánh băng thông và phải scale theo dung lượng upload; API Gateway còn giới hạn payload 10 MB. S3 tự nhận được file lớn và lượng upload đồng thời lớn."
      },
      {
        "choice": "Credential tạm thời, không nhúng access key vào app",
        "reason": "access key nằm trong app có thể bị trích ra và dùng mãi. Credential do Identity Pools cấp tự hết hạn, và quyền của nó bị giới hạn bởi IAM role gắn với Identity Pool."
      },
      {
        "choice": "Identity Pools, không phải User Pools",
        "reason": "User Pools chỉ xác thực người dùng và cấp JWT; JWT không dùng để gọi S3 được. Identity Pools đổi token đó lấy AWS credential tạm thời, thứ mà S3 chấp nhận."
      },
      {
        "choice": "Pre-signed URL khi không muốn client giữ AWS credential",
        "reason": "backend ký sẵn một URL bằng quyền của chính nó; URL chỉ cho đúng một thao tác trên đúng một object và có thời hạn. Client chỉ cần gửi HTTP request tới URL đó."
      }
    ],
    "when": "Người dùng upload file lớn; không muốn file đi qua EC2."
  },
  {
    "id": "queue-decouple",
    "group": "Serverless & Event-driven",
    "title": "Tách rời bằng hàng đợi (decoupling)",
    "flow": [
      {"label": "Producer (web tier)"},
      {"label": "SQS", "service": "sqs"},
      {"label": "Worker EC2 trong ASG / Lambda", "service": "asg"}
    ],
    "desc": "Request được ghi vào SQS để không bị mất khi tải tăng đột biến. Worker scale theo độ dài hàng đợi. Message lỗi nhiều lần chuyển sang DLQ. Cần thứ tự và không trùng thì dùng FIFO.",
    "why": [
      {
        "choice": "SQS ở giữa, producer không gọi thẳng worker",
        "reason": "gọi trực tiếp thì khi worker quá tải hoặc chết, request bị lỗi và mất. SQS lưu message bền vững cho tới khi worker xử lý xong và xóa nó, nên producer vẫn nhận request bình thường dù worker đang chậm."
      },
      {
        "choice": "Scale worker theo độ dài hàng đợi, không theo CPU",
        "reason": "số message đang chờ phản ánh trực tiếp lượng việc còn tồn. CPU của worker không cho biết còn bao nhiêu việc đang nằm trong queue."
      },
      {
        "choice": "Có DLQ",
        "reason": "message xử lý lỗi sẽ hiện lại trong queue sau visibility timeout và bị xử lý lặp đi lặp lại. Sau số lần nhận quy định (maxReceiveCount), SQS chuyển nó sang DLQ để xem xét riêng, không cản các message khác."
      },
      {
        "choice": "Standard queue là mặc định, FIFO chỉ khi cần thứ tự và không trùng",
        "reason": "Standard queue có throughput gần như không giới hạn nhưng message có thể đến trùng và lệch thứ tự. FIFO giữ đúng thứ tự và xử lý đúng một lần, đổi lại throughput bị giới hạn."
      },
      {
        "choice": "SQS, không phải SNS",
        "reason": "SNS đẩy message đi ngay cho subscriber và không giữ lại chờ bên nhận sẵn sàng. Bài toán cần nơi giữ việc lại để worker lấy dần theo sức của mình, đó là cơ chế pull của SQS."
      }
    ],
    "when": "\"Decouple\", \"không mất request khi tải đột biến\", xử lý bất đồng bộ.",
    "services": ["ec2", "lambda"]
  },
  {
    "id": "fan-out",
    "group": "Serverless & Event-driven",
    "title": "Fan-out: một sự kiện, nhiều nơi xử lý",
    "flow": [
      {"label": "Sự kiện (đơn hàng mới)"},
      {"label": "SNS topic", "service": "sns-eventbridge"},
      {"label": "Nhiều SQS queue", "service": "sqs"},
      {"label": "Các service xử lý độc lập"}
    ],
    "desc": "Mỗi hệ thống (thanh toán, kho, email) có queue riêng nên xử lý song song và không ảnh hưởng lẫn nhau. Dùng SNS message filtering để mỗi queue chỉ nhận loại message cần thiết.",
    "why": [
      {
        "choice": "SNS topic ở trước, producer không gửi vào từng queue",
        "reason": "producer chỉ publish một lần và không cần biết có bao nhiêu hệ thống nhận. Thêm hệ thống mới chỉ là thêm một subscription, không phải sửa producer."
      },
      {
        "choice": "SQS đứng sau SNS, không để SNS gọi thẳng vào service",
        "reason": "SNS đẩy message đi ngay và không lưu lại; service đang chết hoặc quá tải có thể bỏ lỡ message. Queue giữ message cho tới khi service xử lý xong, và mỗi service xử lý theo tốc độ riêng."
      },
      {
        "choice": "Mỗi hệ thống một queue riêng, không dùng chung một queue",
        "reason": "trong SQS, mỗi message chỉ được một consumer xử lý rồi xóa. Dùng chung một queue thì các hệ thống tranh nhau message thay vì mỗi hệ thống nhận một bản."
      },
      {
        "choice": "Lọc bằng SNS message filtering",
        "reason": "filter policy đặt trên từng subscription, nên việc lọc diễn ra tại SNS. Queue không nhận message thừa và consumer không phải tự đọc rồi bỏ qua."
      }
    ],
    "when": "Một sự kiện cần gửi tới nhiều hệ thống, đảm bảo không mất message."
  },
  {
    "id": "dynamo-stream",
    "group": "Serverless & Event-driven",
    "title": "Phản ứng khi dữ liệu thay đổi",
    "flow": [
      {"label": "DynamoDB", "service": "dynamodb"},
      {"label": "DynamoDB Streams"},
      {"label": "Lambda", "service": "lambda"},
      {"label": "SNS / OpenSearch / bảng khác"}
    ],
    "desc": "Mỗi thay đổi item kích hoạt Lambda để gửi thông báo, đồng bộ index tìm kiếm, hoặc ghi audit.",
    "why": [
      {
        "choice": "DynamoDB Streams, không để ứng dụng tự gửi thông báo sau khi ghi",
        "reason": "stream ghi lại mọi thay đổi của bảng, bất kể ghi từ đâu. Nếu ứng dụng tự gửi thì có thể ghi xong database rồi lỗi trước khi kịp gửi, và mọi nơi ghi vào bảng đều phải nhớ làm việc đó."
      },
      {
        "choice": "Không scan bảng định kỳ để tìm thay đổi",
        "reason": "scan đọc cả bảng nên tốn read capacity và chỉ phát hiện thay đổi theo chu kỳ. Stream chỉ đưa ra đúng các item vừa thay đổi, gần như ngay lập tức và theo thứ tự thay đổi của từng item."
      },
      {
        "choice": "Lambda đọc stream",
        "reason": "Lambda tự poll stream và nhận record theo batch qua event source mapping, không cần chạy và quản lý một consumer riêng."
      },
      {
        "choice": "Record trong stream chỉ giữ 24 giờ",
        "reason": "DynamoDB Streams dành cho việc phản ứng ngay. Cần giữ lâu hơn hoặc có nhiều consumer thì chuyển thay đổi của bảng sang Kinesis Data Streams."
      }
    ],
    "when": "\"Khi có item mới\", \"gửi email khi đơn hàng được tạo\"."
  },
  {
    "id": "scheduled-job",
    "group": "Serverless & Event-driven",
    "title": "Chạy job định kỳ không cần server",
    "flow": [
      {"label": "EventBridge Scheduler", "service": "sns-eventbridge"},
      {"label": "Lambda / ECS task", "service": "lambda"}
    ],
    "desc": "Thay cho cron job trên EC2. Job ngắn dưới 15 phút dùng Lambda; job dài hơn chạy ECS task trên Fargate.",
    "why": [
      {
        "choice": "EventBridge Scheduler, không phải cron trên EC2",
        "reason": "EC2 chỉ để chạy cron thì phải bật suốt, tính tiền cả lúc rảnh, phải vá, và instance hỏng thì job không chạy. EventBridge Scheduler là dịch vụ managed, chỉ lo việc kích hoạt đúng lịch."
      },
      {
        "choice": "Lambda cho job ngắn",
        "reason": "Lambda chỉ tính tiền theo thời gian chạy và không có gì để quản lý, nhưng mỗi lần chạy tối đa 15 phút."
      },
      {
        "choice": "ECS task trên Fargate cho job dài hơn 15 phút",
        "reason": "Fargate task không bị giới hạn thời gian chạy. Task được khởi động theo lịch, chạy xong thì dừng và chỉ tính tiền trong lúc chạy, vẫn không có server phải quản lý."
      }
    ],
    "when": "Chạy script theo lịch, muốn bỏ EC2 chỉ để chạy cron."
  },
  {
    "id": "workflow",
    "group": "Serverless & Event-driven",
    "title": "Workflow nhiều bước",
    "flow": [
      {"label": "Trigger"},
      {"label": "Step Functions", "service": "step-functions"},
      {"label": "Lambda / ECS / dịch vụ AWS", "service": "lambda"}
    ],
    "desc": "Step Functions điều phối thứ tự các bước, rẽ nhánh, chạy song song, retry và xử lý lỗi; hỗ trợ bước chờ người duyệt.",
    "why": [
      {
        "choice": "Step Functions, không để Lambda gọi Lambda nối tiếp",
        "reason": "Lambda gọi Lambda thì hàm gọi phải chờ hàm kia chạy xong: trả tiền cho thời gian chờ, cả chuỗi bị giới hạn 15 phút, và không có chỗ nào cho thấy quy trình đang ở bước nào. Step Functions giữ trạng thái của quy trình ở bên ngoài các hàm."
      },
      {
        "choice": "Retry và xử lý lỗi khai báo trong state machine",
        "reason": "số lần thử lại, khoảng chờ giữa các lần và nhánh xử lý khi lỗi được cấu hình cho từng bước, không phải viết lại trong code của từng Lambda."
      },
      {
        "choice": "Standard workflow cho bước chờ người duyệt",
        "reason": "Standard workflow chạy được tới 1 năm và có thể tạm dừng ở một bước cho tới khi nhận lại task token, không tốn compute trong lúc chờ. Express workflow chỉ chạy tối đa 5 phút nên không hợp với việc chờ con người."
      },
      {
        "choice": "Step Functions, không phải SQS",
        "reason": "SQS chỉ chuyển message giữa hai thành phần; nó không biết thứ tự các bước, không rẽ nhánh và không theo dõi trạng thái của từng lần chạy."
      }
    ],
    "when": "Quy trình nhiều bước, cần retry hoặc phê duyệt thủ công."
  },
  {
    "id": "lambda-rds",
    "group": "Serverless & Event-driven",
    "title": "Lambda kết nối database quan hệ",
    "flow": [
      {"label": "Lambda (trong VPC)", "service": "lambda"},
      {"label": "RDS Proxy", "service": "rds"},
      {"label": "RDS / Aurora", "service": "aurora"}
    ],
    "desc": "RDS Proxy gom kết nối nên hàng nghìn Lambda chạy đồng thời không làm cạn connection của DB. Thông tin đăng nhập DB lưu trong Secrets Manager.",
    "why": [
      {
        "choice": "RDS Proxy ở giữa Lambda và database",
        "reason": "mỗi bản Lambda đang chạy mở connection riêng tới database, nên khi Lambda scale lên thì số connection vượt giới hạn của DB. RDS Proxy giữ một pool connection và cho nhiều Lambda dùng chung."
      },
      {
        "choice": "Lambda đặt trong VPC",
        "reason": "database và RDS Proxy nằm trong private subnet, chỉ truy cập được từ bên trong VPC. Lambda mặc định chạy ngoài VPC của mình, nên phải gắn nó vào VPC thì mới có đường tới."
      },
      {
        "choice": "Thông tin đăng nhập lưu ở Secrets Manager",
        "reason": "RDS Proxy đọc credential của database từ Secrets Manager, nên mật khẩu không nằm trong code hay biến môi trường của Lambda và được rotate mà không phải deploy lại hàm."
      },
      {
        "choice": "Failover ít gián đoạn hơn",
        "reason": "khi database failover, RDS Proxy tự nối sang instance mới và giữ connection phía ứng dụng, không phụ thuộc vào việc DNS cập nhật."
      }
    ],
    "when": "\"Too many connections\" khi Lambda scale.",
    "services": ["kms"]
  },
  {
    "id": "streaming",
    "group": "Dữ liệu & Phân tích",
    "title": "Thu thập dữ liệu streaming",
    "flow": [
      {"label": "Producer (clickstream, IoT)"},
      {"label": "Kinesis Data Streams", "service": "kinesis"},
      {"label": "Data Firehose", "service": "kinesis"},
      {"label": "S3", "service": "s3"}
    ],
    "desc": "Data Streams cho xử lý real-time và đọc lại dữ liệu; Firehose đọc thẳng từ Data Streams để nạp vào S3. Lambda hoặc Managed Service for Apache Flink là bước xử lý tùy chọn, đọc song song từ Data Streams. Nếu chỉ cần nạp vào S3/Redshift/OpenSearch thì dùng thẳng Firehose cho đơn giản.",
    "why": [
      {
        "choice": "Kinesis Data Streams, không phải SQS",
        "reason": "Data Streams giữ record trong thời gian retention, nên nhiều consumer đọc cùng một dữ liệu độc lập với nhau và đọc lại được; record cùng partition key giữ đúng thứ tự. Trong SQS, message bị xóa sau khi một consumer xử lý xong."
      },
      {
        "choice": "Firehose để nạp vào S3, không tự viết consumer",
        "reason": "Firehose là dịch vụ managed: tự gom record thành batch theo dung lượng hoặc thời gian, nén, đổi format rồi ghi vào S3, không cần viết code hay quản lý server. Vì gom batch nên dữ liệu tới S3 gần real-time, không phải real-time."
      },
      {
        "choice": "Chỉ dùng Firehose khi chỉ cần nạp dữ liệu vào đích",
        "reason": "Firehose không lưu dữ liệu để đọc lại và không cho nhiều ứng dụng cùng đọc, nhưng cũng không có shard phải quản lý. Chỉ thêm Data Streams khi cần xử lý real-time hoặc cần đọc lại dữ liệu."
      }
    ],
    "when": "Dữ liệu real-time, clickstream, log, IoT."
  },
  {
    "id": "data-lake",
    "group": "Dữ liệu & Phân tích",
    "title": "Data lake serverless trên S3",
    "flow": [
      {"label": "S3 (Parquet, partition)", "service": "s3"},
      {"label": "Glue Crawler / Data Catalog", "service": "analytics"},
      {"label": "Athena", "service": "analytics"},
      {"label": "QuickSight"}
    ],
    "desc": "Glue khám phá schema và chuyển CSV/JSON sang Parquet. Athena chạy SQL trực tiếp trên S3, trả tiền theo dữ liệu quét. QuickSight làm dashboard.",
    "why": [
      {
        "choice": "Dữ liệu để trên S3, không nạp vào database",
        "reason": "S3 lưu được mọi định dạng với chi phí thấp và dung lượng không giới hạn. Phần lưu trữ tách khỏi phần tính toán, nên chỉ trả tiền tính toán khi thực sự chạy query."
      },
      {
        "choice": "Parquet và partition",
        "reason": "Athena tính tiền theo lượng dữ liệu quét. Parquet lưu theo cột nên query chỉ đọc những cột cần dùng; partition cho phép bỏ qua hẳn các thư mục không khớp điều kiện lọc. Cả hai làm query rẻ hơn và nhanh hơn."
      },
      {
        "choice": "Glue Data Catalog và Crawler",
        "reason": "file trên S3 không tự mang định nghĩa bảng, còn Athena cần biết schema và vị trí dữ liệu để chạy SQL. Data Catalog lưu metadata đó; Crawler tự đọc file để suy ra schema và partition."
      },
      {
        "choice": "Athena, không phải Redshift hay EMR",
        "reason": "Athena là serverless, không có cluster để dựng và trả tiền theo từng query, hợp với truy vấn ad-hoc. Redshift hợp khi query phức tạp chạy thường xuyên trên dữ liệu đã nạp vào warehouse; EMR đòi quản lý cluster."
      }
    ],
    "when": "Truy vấn ad-hoc dữ liệu trên S3, không muốn quản lý cluster."
  },
  {
    "id": "log-archive",
    "group": "Dữ liệu & Phân tích",
    "title": "Lưu trữ log lâu dài giá rẻ",
    "flow": [
      {"label": "CloudWatch Logs", "service": "cloudwatch"},
      {"label": "Subscription filter"},
      {"label": "Data Firehose", "service": "kinesis"},
      {"label": "S3", "service": "s3"},
      {"label": "Lifecycle → Glacier", "service": "s3-classes"}
    ],
    "desc": "Log mới tra cứu bằng CloudWatch Logs Insights; log cũ chuyển sang S3 rồi Glacier theo lifecycle để tiết kiệm. Truy vấn log trên S3 bằng Athena khi cần.",
    "why": [
      {
        "choice": "Chuyển log cũ sang S3, không giữ mãi trong CloudWatch Logs",
        "reason": "CloudWatch Logs mặc định giữ log vô thời hạn và phí lưu trữ mỗi GB cao hơn S3, nhất là so với các lớp Glacier. Đặt retention ngắn ở CloudWatch và để bản lâu dài nằm ở S3."
      },
      {
        "choice": "Subscription filter, không phải export task",
        "reason": "subscription filter đẩy log sang đích liên tục, gần real-time. Export sang S3 là thao tác chạy từng lần, có thể mất tới 12 giờ và phải tự lên lịch chạy lại."
      },
      {
        "choice": "Firehose làm bước ghi vào S3",
        "reason": "Firehose tự gom log thành batch, nén rồi ghi vào S3, không phải viết và vận hành Lambda cho việc này."
      },
      {
        "choice": "Lifecycle chuyển sang Glacier",
        "reason": "log giữ cho tuân thủ hiếm khi được đọc lại, nên chấp nhận được việc phải chờ lấy ra để đổi lấy giá lưu trữ thấp. Lifecycle rule tự chuyển object theo tuổi, không cần thao tác tay. Lưu ý object ở Glacier Flexible Retrieval hoặc Deep Archive phải restore xong thì Athena mới đọc được."
      }
    ],
    "when": "Giữ log nhiều năm cho tuân thủ với chi phí thấp."
  },
  {
    "id": "read-scaling",
    "group": "Dữ liệu & Phân tích",
    "title": "Giảm tải đọc cho database",
    "flow": [
      {"label": "Ứng dụng"},
      {"label": "ElastiCache (cache-aside)", "service": "elasticache"},
      {"label": "RDS / Aurora + Read Replicas", "service": "rds"}
    ],
    "desc": "Truy vấn lặp lại lấy từ cache; truy vấn báo cáo chuyển sang Read Replica. Với DynamoDB thì dùng DAX.",
    "why": [
      {
        "choice": "ElastiCache cho truy vấn lặp lại",
        "reason": "kết quả nằm trong bộ nhớ nên trả về rất nhanh và request không chạm tới database. Cache chỉ có ích khi cùng một truy vấn được hỏi nhiều lần."
      },
      {
        "choice": "Chiến lược cache-aside",
        "reason": "ứng dụng hỏi cache trước; không có thì đọc database rồi ghi vào cache. Nhờ vậy chỉ dữ liệu thực sự được hỏi mới nằm trong cache. Đổi lại dữ liệu trong cache có thể cũ, nên cần đặt TTL."
      },
      {
        "choice": "Read Replica cho truy vấn báo cáo",
        "reason": "truy vấn báo cáo nặng và mỗi lần một khác nên cache không giúp được. Read Replica có endpoint riêng, nhận các truy vấn này để primary chỉ lo ghi và giao dịch. Replication là bất đồng bộ nên dữ liệu trên replica có thể trễ một chút."
      },
      {
        "choice": "Read Replica, không phải Multi-AZ",
        "reason": "bản standby của RDS Multi-AZ (kiểu một standby) không nhận truy vấn, nó chỉ chờ để failover. Multi-AZ giải quyết high availability, không giải quyết tải đọc."
      },
      {
        "choice": "DAX cho DynamoDB, không phải ElastiCache",
        "reason": "DAX tương thích với API của DynamoDB nên ứng dụng gần như chỉ đổi endpoint. Dùng ElastiCache thì phải tự viết logic đọc ghi cache."
      }
    ],
    "when": "DB quá tải do đọc, cần giảm độ trễ.",
    "services": ["aurora", "dynamodb"]
  },
  {
    "id": "private-outbound",
    "group": "Mạng & Hybrid",
    "title": "Server private cần đi ra internet (tải bản vá, gọi API ngoài)",
    "flow": [
      {"label": "EC2 trong private subnet", "service": "vpc"},
      {"label": "NAT Gateway (public subnet)"},
      {"label": "Internet Gateway"},
      {"label": "Internet"}
    ],
    "desc": "Route table của private subnet trỏ 0.0.0.0/0 → NAT Gateway. NAT Gateway nằm ở public subnet, có Elastic IP; route table của public subnet trỏ 0.0.0.0/0 → Internet Gateway. Gói trả lời đi ngược lại qua NAT về EC2.",
    "why": [
      {
        "choice": "EC2 ở private subnet, không chuyển sang public subnet",
        "reason": "đặt ở public subnet với IP public thì EC2 ra được internet, nhưng internet cũng có đường vào EC2. Bài toán chỉ cần chiều đi ra."
      },
      {
        "choice": "NAT Gateway ở public subnet",
        "reason": "chính NAT Gateway phải ra được internet, nên nó cần nằm ở subnet có route tới Internet Gateway. Đặt NAT ở private subnet thì nó cũng không có đường ra."
      },
      {
        "choice": "Vẫn cần Internet Gateway",
        "reason": "NAT Gateway chỉ đổi IP nguồn của gói tin; cửa nối VPC với internet là Internet Gateway."
      },
      {
        "choice": "Chỉ đi ra, không đi vào",
        "reason": "NAT Gateway chỉ chuyển tiếp kết nối do bên trong khởi tạo. Bên ngoài không thể tự mở kết nối vào EC2 vì EC2 chỉ có IP private."
      }
    ],
    "when": "Instance private cần tải bản cập nhật hoặc gọi dịch vụ bên ngoài, nhưng không được nhận kết nối từ internet."
  },
  {
    "id": "private-s3",
    "group": "Mạng & Hybrid",
    "title": "Truy cập S3 từ private subnet",
    "flow": [
      {"label": "EC2 trong private subnet", "service": "vpc"},
      {"label": "VPC Gateway Endpoint"},
      {"label": "S3 / DynamoDB", "service": "s3"}
    ],
    "desc": "Traffic tới S3/DynamoDB đi trong mạng AWS, không qua internet, không tốn phí NAT Gateway. Bucket policy có thể giới hạn chỉ cho truy cập qua endpoint (aws:SourceVpce). Các dịch vụ khác dùng Interface Endpoint.",
    "why": [
      {
        "choice": "Không đi qua NAT Gateway",
        "reason": "NAT Gateway tính phí theo từng GB và đẩy traffic ra internet. S3 là dịch vụ của AWS nên có thể đi thẳng trong mạng AWS."
      },
      {
        "choice": "Gateway Endpoint, không phải Interface Endpoint",
        "reason": "Gateway Endpoint miễn phí và chỉ cần thêm một route vào route table của private subnet. Interface Endpoint tính phí theo giờ và theo GB, chỉ cần khi truy cập từ on-premises hoặc với dịch vụ khác S3/DynamoDB."
      }
    ],
    "when": "\"Không đi qua internet\", giảm chi phí NAT Gateway.",
    "services": ["cost", "dynamodb"]
  },
  {
    "id": "hybrid",
    "group": "Mạng & Hybrid",
    "title": "Kết nối on-premises với nhiều VPC",
    "flow": [
      {"label": "Data center"},
      {"label": "Direct Connect (chính) + VPN (dự phòng)", "service": "hybrid-network"},
      {"label": "Transit Gateway", "service": "vpc"},
      {"label": "Nhiều VPC"}
    ],
    "desc": "Direct Connect cho băng thông ổn định; Site-to-Site VPN làm đường dự phòng rẻ. Transit Gateway là hub cho mọi VPC. Cần mã hóa trên DX thì chạy VPN qua DX.",
    "why": [
      {
        "choice": "Direct Connect làm đường chính",
        "reason": "Direct Connect là đường truyền riêng, không đi qua internet, nên băng thông và độ trễ ổn định. VPN chạy trên internet nên chất lượng dao động theo internet."
      },
      {
        "choice": "VPN làm dự phòng, không kéo đường Direct Connect thứ hai",
        "reason": "đường Direct Connect thứ hai tốn chi phí cố định và mất nhiều thời gian lắp đặt. Site-to-Site VPN dựng nhanh và rẻ, chấp nhận hiệu năng thấp hơn trong lúc đường chính gặp sự cố."
      },
      {
        "choice": "Transit Gateway, không phải VPC Peering",
        "reason": "VPC Peering không transitive: mỗi cặp VPC cần một peering riêng và mỗi VPC cần kết nối riêng về on-premises. Transit Gateway là hub: mỗi VPC và đường về data center chỉ cần nối vào hub một lần."
      },
      {
        "choice": "Chạy VPN qua Direct Connect khi cần mã hóa",
        "reason": "Direct Connect là đường riêng nhưng mặc định không mã hóa dữ liệu. VPN thêm lớp mã hóa IPsec mà vẫn giữ được độ ổn định của đường riêng."
      }
    ],
    "when": "Hybrid cloud, nhiều VPC, yêu cầu băng thông ổn định."
  },
  {
    "id": "data-migration",
    "group": "Mạng & Hybrid",
    "title": "Di chuyển dữ liệu lên AWS",
    "flow": [
      {"label": "NAS / file server on-premises"},
      {"label": "DataSync (online) hoặc Snowball (offline)", "service": "hybrid-storage"},
      {"label": "S3 / EFS / FSx", "service": "efs-fsx"}
    ],
    "desc": "Mạng đủ nhanh thì dùng DataSync (có lịch, giữ metadata). Dữ liệu cỡ trăm TB trở lên hoặc mạng yếu thì dùng Snowball (hiện nay: từ 07/11/2025 Snowball Edge chỉ còn cho khách hàng cũ; khách mới dùng AWS Data Transfer Terminal để chuyển vật lý). Ứng dụng vẫn cần truy cập dạng NFS/SMB từ on-premises thì dùng Storage Gateway.",
    "why": [
      {
        "choice": "DataSync, không tự viết script copy",
        "reason": "DataSync truyền song song, tự kiểm tra tính toàn vẹn, mã hóa trên đường truyền, chạy theo lịch và chỉ chép phần thay đổi ở các lần sau. Nó cũng giữ metadata và permission của file."
      },
      {
        "choice": "Chuyển offline bằng thiết bị khi dữ liệu rất lớn hoặc mạng yếu",
        "reason": "thời gian truyền qua mạng bằng dung lượng chia cho băng thông. Khi phép tính ra hàng tuần hay hàng tháng, chép vào thiết bị rồi gửi đi nhanh hơn và không chiếm đường truyền đang dùng cho công việc hằng ngày."
      },
      {
        "choice": "Storage Gateway khi on-premises vẫn cần truy cập dữ liệu",
        "reason": "DataSync và Snowball là công cụ chuyển dữ liệu. Storage Gateway là cầu nối dùng lâu dài: ứng dụng on-premises tiếp tục đọc ghi qua NFS/SMB, dữ liệu thật nằm trên AWS và có cache tại chỗ cho dữ liệu hay dùng."
      }
    ],
    "when": "Migration dữ liệu lớn; chọn theo băng thông và thời hạn."
  },
  {
    "id": "db-migration",
    "group": "Mạng & Hybrid",
    "title": "Di chuyển database với downtime tối thiểu",
    "flow": [
      {"label": "Oracle on-premises"},
      {"label": "SCT (đổi schema)", "service": "migration"},
      {"label": "DMS full load + CDC", "service": "migration"},
      {"label": "Aurora PostgreSQL", "service": "aurora"}
    ],
    "desc": "SCT chuyển đổi schema và stored procedure, DMS chép dữ liệu rồi đồng bộ thay đổi liên tục trong khi database cũ vẫn chạy. Khi hai bên khớp nhau thì chuyển ứng dụng sang database mới. Cùng engine (MySQL sang RDS MySQL) thì không cần SCT.",
    "why": [
      {
        "choice": "SCT chạy trước DMS khi đổi engine",
        "reason": "Oracle và PostgreSQL khác nhau về kiểu dữ liệu và ngôn ngữ stored procedure. DMS chuyển dữ liệu, không chuyển đổi stored procedure, view hay trigger; phần đó là việc của SCT."
      },
      {
        "choice": "DMS full load kèm CDC, không dump rồi restore",
        "reason": "dump rồi restore buộc phải dừng ghi vào database nguồn suốt thời gian chép. CDC đọc các thay đổi đang diễn ra ở nguồn và áp sang đích liên tục, nên database cũ vẫn phục vụ và downtime chỉ còn lúc chuyển ứng dụng sang."
      },
      {
        "choice": "Cùng engine thì bỏ SCT",
        "reason": "khi nguồn và đích cùng engine, schema và code trong database đã tương thích, không có gì phải chuyển đổi."
      }
    ],
    "when": "Đề nhắc tới migrate database, đổi engine, \"minimal downtime\".",
    "services": ["rds"]
  },
  {
    "id": "multi-region",
    "group": "HA & Disaster Recovery",
    "title": "Ứng dụng multi-region",
    "flow": [
      {"label": "Route 53 (latency / failover)", "service": "route53"},
      {"label": "ALB ở mỗi region", "service": "elb"},
      {"label": "Aurora Global DB / DynamoDB Global Tables", "service": "aurora"}
    ],
    "desc": "Route 53 đưa người dùng tới region gần nhất hoặc chuyển sang region dự phòng khi health check lỗi. Database sao chép giữa các region với độ trễ thấp. S3 dùng Cross-Region Replication.",
    "why": [
      {
        "choice": "Nhiều region, không chỉ Multi-AZ",
        "reason": "Multi-AZ chỉ chịu được sự cố một AZ trong cùng region. Sự cố cả region, hoặc người dùng ở quá xa region đó, thì cần hạ tầng ở region khác."
      },
      {
        "choice": "Route 53 với latency hoặc failover routing",
        "reason": "latency routing đưa người dùng tới region có độ trễ thấp nhất, hợp khi mọi region cùng phục vụ. Failover routing dựa vào health check để chuyển sang region dự phòng, hợp khi chỉ một region phục vụ chính."
      },
      {
        "choice": "Aurora Global Database cho dữ liệu quan hệ",
        "reason": "việc sao chép sang region khác làm ở tầng storage nên độ trễ thấp và ít ảnh hưởng tới primary; region phụ có thể được promote khi region chính sự cố. Chỉ region primary nhận ghi."
      },
      {
        "choice": "DynamoDB Global Tables khi cần ghi ở nhiều region",
        "reason": "Global Tables cho mọi region cùng đọc và ghi, dữ liệu tự sao chép giữa các region. Aurora Global Database chỉ có một region nhận ghi."
      },
      {
        "choice": "S3 dùng Cross-Region Replication",
        "reason": "bucket thuộc về một region. Cross-Region Replication tự chép object mới sang bucket ở region khác, theo kiểu bất đồng bộ, và yêu cầu bật versioning ở cả hai bucket."
      }
    ],
    "when": "DR với RPO/RTO thấp, người dùng toàn cầu.",
    "services": ["dynamodb", "dr", "global-infra"]
  },
  {
    "id": "backup",
    "group": "HA & Disaster Recovery",
    "title": "Backup tập trung",
    "flow": [
      {"label": "EBS / RDS / DynamoDB / EFS"},
      {"label": "AWS Backup (backup plan)", "service": "dr"},
      {"label": "Copy sang region / account khác"}
    ],
    "desc": "AWS Backup quản lý lịch và thời gian giữ backup cho nhiều dịch vụ ở một chỗ. Copy sang account khác giúp chống xóa nhầm hoặc ransomware; Backup Vault Lock chống xóa backup.",
    "why": [
      {
        "choice": "AWS Backup, không cấu hình backup riêng ở từng dịch vụ",
        "reason": "mỗi dịch vụ có cơ chế snapshot riêng, đặt lịch và thời gian giữ ở từng nơi thì khó kiểm soát. Một backup plan áp chung lịch và retention cho nhiều dịch vụ, chọn tài nguyên theo tag, và có một nơi để kiểm tra việc tuân thủ."
      },
      {
        "choice": "Copy sang region khác",
        "reason": "backup nằm cùng region với dữ liệu gốc thì sự cố cả region làm mất cả hai."
      },
      {
        "choice": "Copy sang account khác",
        "reason": "kẻ chiếm được quyền trong account, hoặc admin thao tác nhầm, có thể xóa cả dữ liệu lẫn backup trong account đó. Bản copy ở account khác nằm sau một ranh giới quyền riêng."
      },
      {
        "choice": "Backup Vault Lock",
        "reason": "Vault Lock biến vault thành dạng WORM: backup không bị xóa hay rút ngắn thời gian giữ trước hạn. Ở compliance mode, kể cả root user cũng không gỡ được."
      }
    ],
    "when": "Backup nhiều dịch vụ, nhiều account, yêu cầu tuân thủ.",
    "services": ["ebs", "rds"]
  },
  {
    "id": "self-healing",
    "group": "HA & Disaster Recovery",
    "title": "Giám sát và tự phục hồi",
    "flow": [
      {"label": "CloudWatch metric", "service": "cloudwatch"},
      {"label": "CloudWatch Alarm"},
      {"label": "SNS (thông báo)", "service": "sns-eventbridge"},
      {"label": "ASG / EC2 recover", "service": "asg"}
    ],
    "desc": "Alarm vừa gửi thông báo qua SNS vừa kích hoạt hành động: scale ASG hoặc recover EC2. ASG dùng ELB health check để thay instance lỗi.",
    "why": [
      {
        "choice": "CloudWatch Alarm làm điểm kích hoạt",
        "reason": "metric chỉ là số liệu. Alarm so metric với ngưỡng và tự kích hoạt hành động khi vượt ngưỡng, không cần người ngồi theo dõi."
      },
      {
        "choice": "Thông báo qua SNS",
        "reason": "alarm không tự gửi email hay tin nhắn. Nó publish vào SNS topic, và SNS phát tới email, SMS, Lambda hoặc hệ thống khác đã subscribe."
      },
      {
        "choice": "ASG dùng ELB health check, không chỉ EC2 status check",
        "reason": "EC2 status check chỉ cho biết instance và hạ tầng bên dưới còn chạy, không biết ứng dụng có còn trả lời hay không. ELB health check gọi vào chính ứng dụng, nên ASG thay được cả instance đang chạy nhưng ứng dụng đã treo."
      },
      {
        "choice": "EC2 recover cho instance đứng riêng lẻ",
        "reason": "với instance không nằm trong ASG, hành động recover chuyển instance sang phần cứng khác khi hạ tầng bên dưới lỗi và giữ nguyên instance ID, IP private, Elastic IP và các EBS volume."
      }
    ],
    "when": "Tự động phát hiện và xử lý sự cố, thông báo cho đội vận hành."
  },
  {
    "id": "multi-account",
    "group": "Bảo mật & Quản trị",
    "title": "Quản trị nhiều account",
    "flow": [
      {"label": "Organizations + Control Tower", "service": "iam"},
      {"label": "SCP chặn hành động / region"},
      {"label": "IAM Identity Center (SSO)"},
      {"label": "Các account thành viên"}
    ],
    "desc": "Control Tower dựng landing zone theo best practice. SCP đặt giới hạn quyền tối đa cho từng OU. Nhân viên đăng nhập một lần qua IAM Identity Center. Log tập trung bằng Organization trail của CloudTrail.",
    "why": [
      {
        "choice": "SCP, không chỉ dựa vào IAM policy",
        "reason": "IAM policy do admin của từng account quản lý nên họ tự nới được. SCP đặt từ Organizations, giới hạn mọi user và role trong account thành viên, kể cả root user. SCP không cấp quyền, nó chỉ đặt trần cho quyền."
      },
      {
        "choice": "IAM Identity Center, không tạo IAM user ở từng account",
        "reason": "IAM user ở mỗi account nghĩa là nhiều bộ mật khẩu và access key dài hạn phải quản lý. Identity Center cho một danh tính đăng nhập một lần, nhận quyền tạm thời ở từng account theo permission set, và nối được với hệ thống danh tính sẵn có của công ty."
      },
      {
        "choice": "Control Tower, không tự dựng từng phần",
        "reason": "Control Tower tự động dựng Organizations, account riêng cho log và audit, bộ guardrail và quy trình tạo account mới theo chuẩn. Tự dựng thì phải ghép và duy trì từng phần đó bằng tay."
      },
      {
        "choice": "Organization trail",
        "reason": "một trail áp cho mọi account trong Organization và ghi về một bucket trung tâm. Account thành viên không tắt hay sửa được trail này."
      }
    ],
    "when": "Nhiều account, nhiều team, cần kiểm soát tập trung.",
    "services": ["cloudtrail-config"]
  },
  {
    "id": "threat-response",
    "group": "Bảo mật & Quản trị",
    "title": "Phát hiện và tự động xử lý mối đe dọa",
    "flow": [
      {"label": "GuardDuty / Config rule", "service": "security-services"},
      {"label": "EventBridge", "service": "sns-eventbridge"},
      {"label": "Lambda / SSM Automation", "service": "lambda"},
      {"label": "SNS thông báo"}
    ],
    "desc": "Finding từ GuardDuty hoặc vi phạm từ AWS Config được đẩy qua EventBridge để tự động cô lập instance, sửa cấu hình (ví dụ tắt public bucket), và báo cho đội bảo mật.",
    "why": [
      {
        "choice": "GuardDuty và AWS Config là hai nguồn phát hiện khác nhau",
        "reason": "GuardDuty phân tích hoạt động (CloudTrail, VPC Flow Logs, DNS log) để tìm hành vi đáng ngờ. AWS Config đánh giá cấu hình của tài nguyên theo rule. Một bên bắt hành vi, một bên bắt cấu hình sai."
      },
      {
        "choice": "EventBridge ở giữa",
        "reason": "GuardDuty chỉ phát hiện, không tự xử lý. Finding được phát thành event; rule trong EventBridge lọc theo loại và mức độ rồi chuyển tới nhiều target cùng lúc, không cần viết code để nối các dịch vụ."
      },
      {
        "choice": "Lambda hoặc SSM Automation để xử lý",
        "reason": "Lambda hợp với logic tự viết, ví dụ đổi Security Group để cô lập instance. SSM Automation chạy runbook có sẵn cho các thao tác vận hành phổ biến, không cần viết code."
      },
      {
        "choice": "Vẫn gửi thông báo qua SNS",
        "reason": "tự động xử lý chỉ chặn tác động trước mắt. Đội bảo mật vẫn cần biết để điều tra nguyên nhân."
      }
    ],
    "when": "\"Tự động khắc phục\" (auto remediation) sự cố bảo mật.",
    "services": ["cloudtrail-config"]
  },
  {
    "id": "encryption",
    "group": "Bảo mật & Quản trị",
    "title": "Mã hóa dữ liệu có kiểm soát và audit",
    "flow": [
      {"label": "KMS customer managed key", "service": "kms"},
      {"label": "S3 (SSE-KMS) / EBS / RDS (mã hóa bằng KMS)", "service": "ebs"},
      {"label": "CloudTrail ghi lại việc dùng key", "service": "cloudtrail-config"}
    ],
    "desc": "Key policy quy định ai được dùng key; mọi lần mã hóa/giải mã đều được CloudTrail ghi lại. Copy snapshot EBS/RDS (hoặc AWS Backup) sang region khác luôn được mã hóa lại bằng key ở region đích, kể cả khi dùng multi-region key. Riêng S3 replication có thể dùng bản replica của multi-region key ở region đích.",
    "why": [
      {
        "choice": "Customer managed key, không phải AWS managed key hay SSE-S3",
        "reason": "với customer managed key, mình viết key policy, bật tắt key, chọn cách rotate và cấp quyền cho account khác. AWS managed key không sửa được key policy. Với SSE-S3, key do S3 tự quản lý, không kiểm soát và không audit được việc dùng key."
      },
      {
        "choice": "Quyền dùng key tách khỏi quyền đọc dữ liệu",
        "reason": "muốn đọc object mã hóa bằng SSE-KMS phải có cả quyền trên S3 lẫn quyền kms:Decrypt trên key. Người có quyền đọc bucket nhưng không được key policy cho phép thì vẫn không đọc được dữ liệu."
      },
      {
        "choice": "CloudTrail làm nơi audit",
        "reason": "mỗi lần mã hóa hay giải mã là một lời gọi API tới KMS, và CloudTrail ghi lại ai gọi, lúc nào, với key nào."
      },
      {
        "choice": "Mã hóa lại bằng key ở region đích khi copy snapshot sang region khác",
        "reason": "KMS key là tài nguyên theo region; region đích không dùng được key nằm ở region nguồn, nên phải chỉ định một key có ở region đích."
      }
    ],
    "when": "Yêu cầu kiểm soát key, audit, tuân thủ.",
    "services": ["s3", "rds"]
  },
  {
    "id": "cost-compute",
    "group": "Chi phí & Hiệu năng",
    "title": "Kết hợp các hình thức mua EC2",
    "flow": [
      {"label": "Savings Plans / RI (tải nền)", "service": "cost"},
      {"label": "On-Demand (tải dao động)", "service": "ec2"},
      {"label": "Spot (tải chịu gián đoạn)", "service": "asg"}
    ],
    "desc": "ASG với mixed instances policy: phần nền chạy On-Demand được phủ bởi Savings Plans, phần tăng thêm dùng Spot để giảm chi phí.",
    "why": [
      {
        "choice": "Savings Plans hoặc RI cho tải nền",
        "reason": "hai hình thức này giảm giá để đổi lấy cam kết dùng 1 hoặc 3 năm, nên chỉ có lợi với phần tải chạy liên tục."
      },
      {
        "choice": "On-Demand cho phần dao động",
        "reason": "On-Demand không cần cam kết và không bị thu hồi. Cam kết cho phần tải chỉ thỉnh thoảng mới chạy là trả tiền cho cả thời gian không dùng."
      },
      {
        "choice": "Spot cho phần chịu được gián đoạn, không chạy toàn bộ bằng Spot",
        "reason": "Spot rẻ nhất nhưng AWS có thể thu hồi instance, chỉ báo trước 2 phút. Vì vậy Spot chỉ hợp với phần việc stateless, làm lại được; phần phải luôn sẵn sàng cần On-Demand."
      },
      {
        "choice": "Mixed instances policy với nhiều instance type",
        "reason": "mỗi cặp instance type và AZ là một nguồn Spot capacity riêng và có thể cạn. Khai báo nhiều instance type trên nhiều AZ giúp ASG lấy capacity từ nguồn khác khi một nguồn bị thu hồi."
      }
    ],
    "when": "Tối ưu chi phí compute cho tải có phần cố định và phần biến động."
  },
  {
    "id": "hpc",
    "group": "Chi phí & Hiệu năng",
    "title": "HPC / Machine learning hiệu năng cao",
    "flow": [
      {"label": "S3 (dữ liệu gốc)", "service": "s3"},
      {"label": "FSx for Lustre", "service": "efs-fsx"},
      {"label": "EC2 trong Cluster Placement Group", "service": "ec2"}
    ],
    "desc": "FSx for Lustre liên kết với S3 để đọc dữ liệu với throughput cao. Cluster placement group (có thể kèm Elastic Fabric Adapter) cho độ trễ mạng thấp giữa các node.",
    "why": [
      {
        "choice": "FSx for Lustre, không phải EFS",
        "reason": "Lustre là parallel file system làm riêng cho HPC: nhiều node đọc ghi song song với throughput rất cao và độ trễ thấp. EFS là file system NFS đa dụng, không nhắm tới mức hiệu năng đó."
      },
      {
        "choice": "Liên kết FSx for Lustre với S3",
        "reason": "dữ liệu gốc nằm ở S3 cho rẻ và bền. Lustre hiện các object đó dưới dạng file và chỉ tải nội dung khi được truy cập; kết quả ghi ngược lại S3 được, nên xong việc có thể xóa file system."
      },
      {
        "choice": "Cluster placement group",
        "reason": "các instance được đặt gần nhau trong cùng một AZ nên mạng giữa các node có độ trễ thấp và throughput cao. Đổi lại, sự cố phần cứng dễ ảnh hưởng nhiều node cùng lúc, nên kiểu này dành cho hiệu năng, không dành cho high availability."
      },
      {
        "choice": "Elastic Fabric Adapter",
        "reason": "EFA cho ứng dụng HPC (ví dụ dùng MPI) giao tiếp giữa các node mà bỏ qua kernel của hệ điều hành, nên độ trễ thấp và đều hơn so với card mạng thường."
      }
    ],
    "when": "HPC, mô phỏng, ML training cần throughput và độ trễ thấp."
  }
]);
