CREATE TABLE IF NOT EXISTS public.coupons (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    code TEXT NOT NULL UNIQUE,
    discount_type TEXT NOT NULL CHECK (discount_type IN ('percentage', 'fixed')),
    discount_value DECIMAL(10, 2) NOT NULL,
    min_purchase DECIMAL(10, 2) DEFAULT 0,
    max_discount DECIMAL(10, 2) DEFAULT NULL,
    start_date TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    end_date TIMESTAMP WITH TIME ZONE DEFAULT NULL,
    is_active BOOLEAN DEFAULT TRUE,
    usage_limit INTEGER DEFAULT NULL,
    usage_count INTEGER DEFAULT 0,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Add some sample coupons
INSERT INTO public.coupons (code, discount_type, discount_value, min_purchase, max_discount, end_date, is_active)
VALUES 
('WELCOME10', 'percentage', 10, 0, 100, NOW() + INTERVAL '30 days', TRUE),
('SUMMER20', 'percentage', 20, 50, 200, NOW() + INTERVAL '60 days', TRUE),
('FLAT50', 'fixed', 50, 100, NULL, NOW() + INTERVAL '15 days', TRUE);

-- Create RLS policies
ALTER TABLE public.coupons ENABLE ROW LEVEL SECURITY;

-- Allow anyone to read coupons
CREATE POLICY "Allow anyone to read coupons" ON public.coupons
FOR SELECT USING (true);

-- Only allow admins to modify coupons
CREATE POLICY "Allow admins to modify coupons" ON public.coupons
FOR ALL USING (
    auth.uid() IN (
        SELECT id FROM public.profiles WHERE role = 'admin'
    )
);
