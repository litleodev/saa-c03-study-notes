// Auto Scaling Group — Amazon EC2 Auto Scaling. Schema: xem data/README.md
SAA.add("service", {
  "id": "asg",
  "name": "Auto Scaling Group",
  "fullName": "Amazon EC2 Auto Scaling",
  "priority": 3,
  "summary": "Tự động tăng giảm số EC2 theo tải và thay thế instance lỗi. Kết hợp với ELB để đạt high availability.",
  "sections": [
    {
      "title": "Nền tảng: capacity, launch template, phạm vi AZ",
      "items": [
        {
          "type": "table",
          "label": "Capacity",
          "note": "Ba con số quyết định ASG được chạy bao nhiêu instance.",
          "columns": ["Thông số", "Ý nghĩa", "Ví dụ (min 2, desired 4, max 10)"],
          "rows": [
            ["Min", "Số instance tối thiểu, ASG không giảm xuống dưới mức này.", "Đêm vắng khách vẫn còn ít nhất 2 instance."],
            ["Desired", "Số instance ASG đang cố duy trì. Chính sách scaling hoạt động bằng cách thay đổi con số này.", "1 instance hỏng, còn 3: ASG tự tạo thêm 1 để về lại 4."],
            ["Max", "Số instance tối đa, dùng để chặn chi phí tăng quá mức.", "Tải cao đến đâu cũng không vượt quá 10."]
          ]
        },
        {
          "label": "Launch Template",
          "text": "khuôn mẫu để tạo instance (AMI, instance type, Security Group, IAM Role, User Data), có quản lý phiên bản. Thay cho Launch Configuration đời cũ. <b>ASG không có Security Group riêng</b>: SG khai báo trong launch template và gắn vào từng instance."
        },
        {
          "label": "Trải nhiều AZ",
          "text": "trải ASG trên <b>nhiều AZ</b> để chịu được sự cố một AZ. ASG (cũng như ALB) chỉ trải nhiều AZ <b>trong một Region</b>, không span nhiều Region; cần đa Region thì mỗi Region một bộ ASG + ALB riêng."
        },
        {
          "label": "Mixed instances policy",
          "text": "hỗ trợ kết hợp On-Demand và Spot trong cùng một group."
        }
      ]
    },
    {
      "title": "Chính sách scaling",
      "items": [
        {
          "type": "table",
          "label": "Chính sách scaling",
          "note": "Hỏi trước: tải có biết trước không? Biết giờ cụ thể thì Scheduled, có chu kỳ lặp lại thì Predictive, còn lại dùng Target Tracking.",
          "columns": ["Chính sách", "Cách hoạt động", "Dùng khi", "Phân biệt"],
          "rows": [
            ["Target Tracking", "Đặt mức mục tiêu cho một chỉ số (ví dụ CPU 50%), ASG tự thêm bớt để giữ mức đó.", "Lựa chọn mặc định cho đa số trường hợp.", "Tự tạo và quản lý CloudWatch alarm, ít cấu hình nhất."],
            ["Step Scaling", "Alarm kích hoạt, số instance thêm bớt tùy mức vượt ngưỡng (CPU 60–80% thêm 1, trên 80% thêm 3).", "Cần phản ứng khác nhau theo từng mức tải.", "Vẫn phản ứng với alarm mới khi đang scale, không phải chờ cooldown như Simple."],
            ["Simple Scaling", "Alarm kích hoạt một hành động cố định (ví dụ thêm 1), rồi chờ hết cooldown mới làm tiếp.", "Kiểu cũ, AWS khuyên dùng Target Tracking hoặc Step.", "Chỉ có một mức phản ứng, chậm khi tải tăng nhanh."],
            ["Scheduled", "Đổi min/desired/max theo giờ định sẵn.", "Biết chính xác thời điểm tải tăng (9h sáng, ngày sale).", "Không nhìn tải thực tế, nên thường kết hợp với Target Tracking."],
            ["Predictive", "Dùng ML học từ lịch sử tải, tăng instance trước khi tải đến.", "Tải lặp theo chu kỳ ngày/tuần và ứng dụng khởi động lâu.", "Tự tìm ra chu kỳ, còn Scheduled thì bạn phải tự đặt giờ. Thường dùng kèm Target Tracking: Predictive tăng trước theo dự báo, Target Tracking xử lý spike bất ngờ. Step/Simple chỉ phản ứng sau khi tải đã tăng."]
          ]
        },
        {
          "label": "Cooldown",
          "text": "khoảng chờ sau một lần scale (mặc định 300 giây) để instance mới kịp nhận tải, tránh scale liên tục. Áp dụng cho Simple Scaling; Target Tracking và Step dùng <b>instance warmup</b> với mục đích tương tự."
        },
        {
          "label": "Scale theo SQS queue",
          "list": [
            "Dùng Target Tracking với custom metric <b>backlog per instance</b> = ApproximateNumberOfMessagesVisible (số message đang chờ) / số instance InService.",
            "Target = độ trễ chấp nhận được / thời gian xử lý 1 message (ví dụ 10 giây / 0,1 giây = 100 message mỗi instance).",
            "Target Tracking điều chỉnh liên tục theo metric này; Step chỉ thay đổi theo bậc cố định, Simple phải chờ cooldown, Scheduled không theo tải thực tế nên không xử lý được spike."
          ]
        }
      ]
    },
    {
      "title": "Health check và thay instance lỗi",
      "items": [
        {
          "label": "Health check",
          "list": [
            "Mặc định là EC2 status check; nên bật <b>ELB health check</b> để thay instance khi ứng dụng lỗi.",
            "Chọn EC2 hay ELB health check là cấu hình của <b>ASG</b>. ALB/ELB luôn dùng health check của chính nó (protocol, port, path khai báo ở target group), không cấu hình được để dùng EC2 status check."
          ]
        },
        {
          "type": "table",
          "label": "Thứ tự thay instance",
          "note": "Hai tình huống có thứ tự ngược nhau. Mẹo nhớ: Rebalance thì launch trước, Unhealthy thì terminate trước.",
          "columns": ["Tình huống", "Thứ tự", "Lý do"],
          "rows": [
            ["AZ Rebalancing", "<b>Launch</b> instance mới ở AZ thiếu trước, rồi mới <b>terminate</b> instance ở AZ thừa.", "Các AZ bị lệch số instance (terminate thủ công, đổi AZ, AZ phục hồi). Launch trước để không giảm capacity."],
            ["Instance unhealthy", "<b>Terminate</b> instance unhealthy trước, rồi một scaling activity khác <b>launch</b> instance thay thế.", "Instance lỗi không phục vụ được, ASG bỏ nó đi rồi tạo lại cho đủ desired."]
          ]
        },
        {
          "type": "table",
          "label": "Vì sao ASG chưa terminate instance lỗi",
          "note": "Custom health check gọi <b>SetInstanceHealth</b> = Unhealthy thì ASG <b>vẫn terminate</b>. ASG terminate được cả Spot.",
          "columns": ["Nguyên nhân", "Cách hoạt động", "Xử lý"],
          "rows": [
            ["Health check grace period", "Sau khi instance InService, ASG chưa xét health cho tới khi hết grace period.", "Instance lỗi trong khoảng này chưa bị thay. Chờ hết grace period hoặc giảm thời gian này."],
            ["Instance status Impaired", "ASG chờ vài phút cho instance tự hồi phục. Thiếu dữ liệu status check trong CloudWatch cũng làm ASG chậm terminate.", "Không phải lỗi cấu hình, ASG sẽ thay sau khi chờ."],
            ["Health check type = EC2", "ASG bỏ qua kết quả của ELB: ELB báo OutOfService nhưng ASG vẫn thấy Healthy.", "Đổi health check type sang <b>ELB</b>."]
          ]
        }
      ]
    },
    {
      "title": "Scale in và bảo trì",
      "items": [
        {
          "label": "Default termination policy",
          "list": [
            "Khi scale in: chọn AZ có nhiều instance nhất → cân bằng theo allocation strategy On-Demand/Spot → instance dùng <b>launch configuration cũ nhất</b> (ưu tiên trước launch template cũ nhất) → instance gần giờ tính tiền kế tiếp nhất → ngẫu nhiên.",
            "<b>Instance scale-in protection</b>: bật cho cả ASG hoặc từng instance để ASG không chọn instance đó khi scale in."
          ]
        },
        {
          "type": "table",
          "label": "Tạm ngừng ASG khi bảo trì",
          "columns": ["Cách", "Cách hoạt động", "Dùng khi", "Phân biệt"],
          "rows": [
            ["Standby", "Đưa instance InService sang Standby. Instance vẫn thuộc ASG nhưng không nhận traffic từ ELB và không bị health check thay thế. Xong thì exit Standby để quay lại InService.", "Patch, cập nhật hoặc troubleshoot <b>một instance</b> cụ thể.", "Tác động lên từng instance."],
            ["Suspend processes", "Tạm dừng từng process của ASG: Launch, Terminate, HealthCheck, <b>ReplaceUnhealthy</b>, AZRebalance, AlarmNotification, ScheduledActions, AddToLoadBalancer...", "Không muốn ASG thay instance trong lúc bảo trì: suspend <b>ReplaceUnhealthy</b>.", "Tác động lên cả group. Resume lại thì instance còn unhealthy sẽ bị thay. Suspend <b>ScheduledActions</b> chỉ dừng scheduled scaling, không ngăn việc thay instance."]
          ]
        }
      ]
    },
    {
      "title": "Thiết kế HA và chi phí",
      "items": [
        {
          "label": "HA tối thiểu",
          "text": "cần ít nhất <b>2 instance ở 2 AZ khác nhau</b>. Min = 1 thì không HA (instance hoặc AZ hỏng là gián đoạn tới khi ASG tạo lại). Phần min chạy liên tục nên mua Reserved Instances hoặc Savings Plans."
        },
        {
          "label": "Tính capacity chịu mất 1 AZ",
          "list": [
            "Cần tối thiểu M instance, trải trên N AZ thì mỗi AZ cần ceil(M/(N−1)). Trải 2 AZ thì min = 2N (N = số instance tối thiểu).",
            "Ví dụ M = 4: 2 AZ × 4 = 8 instance; <b>3 AZ × 2 = 6 instance</b> (rẻ hơn). Càng nhiều AZ thì phần dư thừa càng ít."
          ]
        },
        {
          "label": "Tự phục hồi cho app chỉ chạy được trên 1 instance",
          "list": [
            "App monolith: ASG trải nhiều AZ với <b>min = max = desired = 1</b>. Instance hoặc AZ hỏng thì ASG launch instance mới ở AZ còn lại.",
            "Không cần ALB (tốn phí LB chỉ để trỏ tới 1 instance); không đặt desired = 2 vì app không chạy phân tán được.",
            "Cần địa chỉ cố định thì gắn lại <b>Elastic IP</b> bằng User Data (xem mục EC2, Thành phần mạng)."
          ]
        },
        {
          "label": "Scale ngang thay vì scale dọc",
          "text": "app stateless bị quá tải → thêm instance bằng ASG sau ALB (co giãn theo tải, dùng được Spot hoặc mixed instances). Tăng CPU/RAM của một máy hoặc một task (scale dọc) vẫn là một điểm nghẽn và một điểm lỗi; thêm một instance cố định thì không co giãn theo tải."
        }
      ]
    }
  ],
  "tips": [
    {
      "q": "Tải tăng vào giờ cố định biết trước (9h sáng mỗi ngày)",
      "a": "<b>Scheduled Scaling</b>."
    },
    {"q": "Đơn giản nhất, giữ CPU quanh một mức", "a": "<b>Target Tracking</b>."},
    {
      "q": "Tải lặp theo chu kỳ, instance khởi động lâu nên scale không kịp",
      "a": "<b>Predictive Scaling</b>."
    },
    {
      "q": "Tải có chu kỳ biết trước <b>và</b> có spike bất ngờ",
      "a": "<b>Predictive Scaling + Target Tracking</b>. Loại Step, Simple, Scheduled + chỉnh tay."
    },
    {
      "q": "Scale theo số message trong SQS",
      "a": "<b>Target Tracking</b> với metric <b>backlog per instance</b>. Loại Simple, Step, Scheduled."
    },
    {
      "q": "Instance còn chạy nhưng ứng dụng lỗi mà không bị thay",
      "a": "bật <b>ELB health check</b> cho ASG."
    },
    {
      "q": "Đáp án “cấu hình ALB dùng EC2 health check”",
      "a": "sai. ALB đã loại instance mà ASG không thay → đổi health check type của ASG sang <b>ELB</b>."
    },
    {
      "q": "AZ Rebalancing",
      "a": "<b>launch trước, terminate sau</b>. Thay instance unhealthy → <b>terminate trước, launch sau</b>."
    },
    {
      "q": "Instance unhealthy mà ASG chưa terminate",
      "a": "<b>grace period</b> chưa hết, instance đang <b>Impaired</b>, hoặc health check type vẫn là <b>EC2</b>. Tăng min capacity chỉ launch thêm instance mới, không giữ instance lỗi."
    },
    {
      "q": "Đáp án “ASG không terminate Spot” hoặc “custom health check (SetInstanceHealth) không làm ASG terminate”",
      "a": "sai."
    },
    {
      "q": "Scale in với default termination policy",
      "a": "<b>AZ đông nhất</b> trước, rồi instance có <b>launch configuration cũ nhất</b>."
    },
    {
      "q": "Patch một instance trong ASG mà không muốn bị thay",
      "a": "<b>Standby</b> hoặc suspend <b>ReplaceUnhealthy</b>. Loại suspend ScheduledActions."
    },
    {
      "q": "ASG + ELB trải nhiều AZ, cần HA với chi phí thấp nhất",
      "a": "<b>min = 2</b>. Phần min chạy liên tục → <b>Reserved Instances/Savings Plans</b>."
    },
    {
      "q": "HA rẻ nhất, mất 1 AZ vẫn đủ M instance",
      "a": "tính <b>ceil(M/(N−1)) × N</b> cho từng số AZ, chọn tổng nhỏ nhất."
    },
    {
      "q": "Ứng dụng critical cần tối thiểu N instance mọi lúc",
      "a": "<b>min = 2N trải 2 AZ</b>."
    },
    {"q": "Đáp án ASG hoặc ALB trải nhiều Region", "a": "sai."},
    {
      "q": "App monolith chỉ chạy được trên 1 server, phải tự phục hồi khi mất AZ, rẻ nhất",
      "a": "<b>ASG 2 AZ, min = max = desired = 1</b> + <b>Elastic IP</b> gắn lại bằng User Data + IAM role. Loại ALB, desired = 2, Spot Fleet."
    },
    {
      "q": "App stateless 1 EC2, spike gây lỗi 5xx, cần rẻ",
      "a": "AMI → launch template → <b>ASG (Spot hoặc mixed) + ALB</b>. Loại tăng CPU/RAM một task Fargate, thêm 1 instance On-Demand cố định."
    }
  ],
  "compare": [
    {
      "name": "ELB",
      "diff": "ELB phân phối traffic; ASG điều chỉnh số lượng instance. Hai dịch vụ thường đi cùng nhau."
    }
  ]
});
